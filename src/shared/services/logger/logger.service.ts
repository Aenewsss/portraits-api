import { Inject, Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { LogMetadata } from './interfaces/log-metadata.interface';
import { LogLevel } from './enum/log-level.enum';
import { RequestErrorLog } from './interfaces/request-error-log.interface';
import { ILoggerService } from './interfaces/logger-service.interface';
import { Log, Logging } from '@google-cloud/logging';
import { ITraceService, TRACE_SERVICE_TOKEN } from '../trace/interfaces/trace-service.interface';

@Injectable()
export class LoggerService implements ILoggerService {
    private readonly localLogger = new Logger(LoggerService.name);
    private logging: Logging;
    private log: Log;
    private context: string = 'Application';
    private persistentMetadata: LogMetadata = {};
    private currentLogLevel: LogLevel;
    private readonly gcpEnabled: boolean;
    private readonly severityPriority: Record<LogLevel, number> = {
        [LogLevel.CRITICAL]: 0,
        [LogLevel.ERROR]: 1,
        [LogLevel.WARNING]: 2,
        [LogLevel.INFO]: 3,
        [LogLevel.DEBUG]: 4,
    };

    constructor(
        @Inject(TRACE_SERVICE_TOKEN)
        private readonly traceService: ITraceService,
        private readonly configService: ConfigService,
    ) {
        this.gcpEnabled =
            this.configService.get<string>('GCP_LOGGING_ENABLED') !== 'false' &&
            this.configService.get<string>('NODE_ENV') !== 'test';

        if (this.gcpEnabled) {
            this.initializeLogging();
        }

        const level = this.configService.get<string>('LOG_LEVEL')?.toUpperCase() as LogLevel;
        this.currentLogLevel = Object.values(LogLevel).includes(level) ? level : LogLevel.INFO;

        this.localLogger.log(`Logger initialized with level: ${this.currentLogLevel}`);
    }

    private initializeLogging(): void {
        try {
            const credentials = this.configService.get<string>('GOOGLE_LOGGING_CREDENTIALS');
            const projectId = this.configService.get<string>('GCP_PROJECT_ID');
            const projectName = this.configService.get<string>('PROJECT_NAME', 'default-service');

            this.logging = new Logging(credentials ? { keyFilename: credentials, projectId } : { projectId });
            this.log = this.logging.log(projectName);
        } catch (error) {
            this.localLogger.error(`Failed to initialize GCP logging: ${error.message}`);
        }
    }

    public setLogLevel(level: LogLevel): void {
        this.currentLogLevel = level;
    }

    public setContext(context: string): ILoggerService {
        this.context = context;
        return this;
    }

    public child(metadata: LogMetadata): ILoggerService {
        const childLogger = new LoggerService(this.traceService, this.configService);
        childLogger.context = this.context;
        childLogger.persistentMetadata = { ...this.persistentMetadata, ...metadata };
        childLogger.setLogLevel(this.currentLogLevel);
        return childLogger;
    }

    public async debug(message: string, meta: LogMetadata = {}): Promise<void> {
        await this.writeLog(LogLevel.DEBUG, message, meta);
    }

    public async info(message: string, meta: LogMetadata = {}): Promise<void> {
        await this.writeLog(LogLevel.INFO, message, meta);
    }

    public async warn(message: string, meta: LogMetadata = {}): Promise<void> {
        await this.writeLog(LogLevel.WARNING, message, meta);
    }

    public async error(messageOrDto: string | RequestErrorLog, meta: LogMetadata = {}): Promise<void> {
        if (typeof messageOrDto === 'string') {
            await this.writeLog(LogLevel.ERROR, messageOrDto, meta);
        } else {
            await this.writeErrorLog(messageOrDto);
        }
    }

    public async critical(message: string, meta: LogMetadata = {}): Promise<void> {
        await this.writeLog(LogLevel.CRITICAL, message, meta);
    }

    private async writeLog(severity: LogLevel, message: string, meta: LogMetadata): Promise<void> {
        if (this.severityPriority[severity] > this.severityPriority[this.currentLogLevel]) {
            return;
        }

        if (meta.body) {
            meta.body = this.sanitizeBody(meta.body);
        }

        if (meta.args) {
            meta.args = this.sanitizeBody(meta.args);
        }

        const traceId = this.traceService.getTraceId();
        const timestamp = new Date().toISOString();
        const formattedMessage = this.context ? `[${this.context}] ${message}` : message;

        const logData = {
            severity,
            message: formattedMessage,
            timestamp,
            context: this.context,
            ...this.persistentMetadata,
            ...meta,
            traceId,
        };

        const cleanedLogData = this.cleanObject(logData);

        this.logToNestLogger(severity, cleanedLogData);

        if (this.gcpEnabled) {
            try {
                if (this.log) {
                    const entry = this.log.entry(
                        {
                            resource: { type: 'global' },
                            severity,
                            trace: traceId ? this.formatTraceId(traceId) : undefined,
                        },
                        cleanedLogData,
                    );
                    await this.log.write(entry);
                }
            } catch (error) {
                this.localLogger.error(`Failed to send log to Google Cloud: ${error.message}`, error.stack);
            }
        }
    }

    private async writeErrorLog(dto: RequestErrorLog): Promise<void> {
        if (this.severityPriority[LogLevel.ERROR] > this.severityPriority[this.currentLogLevel]) {
            return;
        }

        const traceId = this.traceService.getTraceId();
        const timestamp = new Date().toISOString();

        const errorData = {
            severity: LogLevel.ERROR,
            message: dto.error,
            timestamp,
            context: this.context,
            error: {
                message: dto.error,
                stack: dto.stack,
                statusCode: dto.statusCode,
            },
            request: {
                path: dto.path,
                method: dto.method,
                body: this.sanitizeBody(dto.body),
                query: dto.query,
                headers: this.sanitizeHeaders(dto.headers),
            },
            userId: dto.userId,
            traceId,
            ...this.persistentMetadata,
            ...dto.metadata,
        };

        const cleanedErrorData = this.cleanObject(errorData);

        this.localLogger.error(`[${this.context}] ${dto.error}`, JSON.stringify(cleanedErrorData, null, 2));

        if (this.gcpEnabled) {
            try {
                if (this.log) {
                    const entry = this.log.entry(
                        {
                            resource: { type: 'global' },
                            severity: LogLevel.ERROR,
                            trace: traceId ? this.formatTraceId(traceId) : undefined,
                        },
                        cleanedErrorData,
                    );
                    await this.log.write(entry);
                }
            } catch (error) {
                this.localLogger.error(`Failed to send error log to Google Cloud: ${error.message}`, error.stack);
            }
        }
    }

    private formatTraceId(traceId: string): string {
        const projectId = this.configService.get<string>('GCP_PROJECT_ID');
        return projectId ? `projects/${projectId}/traces/${traceId}` : traceId;
    }

    private sanitizeBody(body: any): any {
        if (!body) return undefined;

        const clone = this.deepClone(body);
        const sensitiveFields = ['password', 'token', 'secret', 'apiKey', 'authorization'];
        return this.sanitizeObject(clone, sensitiveFields);
    }

    private sanitizeHeaders(headers?: Record<string, string>): Record<string, string> | undefined {
        if (!headers) return undefined;
        const sensitiveHeaders = ['authorization', 'cookie', 'x-api-key'];
        return this.sanitizeObject(headers, sensitiveHeaders);
    }

    private sanitizeObject(obj: any, sensitiveFields: string[]): any {
        if (!obj || typeof obj !== 'object') return obj;

        const sanitized = Array.isArray(obj) ? [...obj] : { ...obj };

        for (const key of Object.keys(sanitized)) {
            const lowerKey = key.toLowerCase();

            if (sensitiveFields.some((field) => lowerKey.includes(field))) {
                sanitized[key] = '**************';
            } else if (typeof sanitized[key] === 'object') {
                sanitized[key] = this.sanitizeObject(sanitized[key], sensitiveFields);
            }
        }

        return sanitized;
    }

    private cleanObject(obj: any): any {
        if (!obj || typeof obj !== 'object') return obj;
        const cleaned: any = {};
        for (const [key, value] of Object.entries(obj)) {
            if (value !== undefined && value !== null) {
                if (typeof value === 'object' && !Array.isArray(value)) {
                    const cleanedValue = this.cleanObject(value);
                    if (Object.keys(cleanedValue).length > 0) {
                        cleaned[key] = cleanedValue;
                    }
                } else {
                    cleaned[key] = value;
                }
            }
        }
        return cleaned;
    }

    private logToNestLogger(severity: LogLevel, data: any) {
        const { message, ...rest } = data;
        const metaString = Object.keys(rest).length ? JSON.stringify(rest) : '';
        const formattedMessage = `${message} ${metaString}`.trim();

        const logActions: Record<LogLevel, () => void> = {
            [LogLevel.DEBUG]: () => this.localLogger.debug(formattedMessage),
            [LogLevel.INFO]: () => this.localLogger.log(formattedMessage),
            [LogLevel.WARNING]: () => this.localLogger.warn(formattedMessage),
            [LogLevel.ERROR]: () => this.localLogger.error(formattedMessage),
            [LogLevel.CRITICAL]: () => this.localLogger.error(formattedMessage),
        };

        (logActions[severity] || (() => this.localLogger.verbose(formattedMessage)))();
    }

    private deepClone<T>(value: T): T {
        return value === undefined ? value : JSON.parse(JSON.stringify(value));
    }
}
