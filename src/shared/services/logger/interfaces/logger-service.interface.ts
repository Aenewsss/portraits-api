import { LogLevel } from '../enum/log-level.enum';
import { LogMetadata } from './log-metadata.interface';
import { RequestErrorLog } from './request-error-log.interface';

export const LOGGER_SERVICE_TOKEN = Symbol('ILoggerService');

export interface ILoggerService {
  debug(message: string, meta?: LogMetadata): Promise<void>;
  info(message: string, meta?: LogMetadata): Promise<void>;
  warn(message: string, meta?: LogMetadata): Promise<void>;
  error(message: string, meta?: LogMetadata): Promise<void>;
  error(dto: RequestErrorLog): Promise<void>;
  critical(message: string, meta?: LogMetadata): Promise<void>;
  setLogLevel(level: LogLevel): void;
  setContext(context: string): ILoggerService;
  child(metadata: LogMetadata): ILoggerService;
}
