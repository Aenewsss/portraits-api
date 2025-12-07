import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ClsService } from 'nestjs-cls';
import { v4 as uuidv4 } from 'uuid';
import { ITraceService } from './interfaces/trace-service.interface';

@Injectable()
export class TraceService implements ITraceService {
    private readonly service: string;
    private readonly DEFAULT_TTL = 300;

    constructor(
        private readonly cls: ClsService,
        private readonly configService: ConfigService,
    ) {
        this.service =
            this.configService.get<string>('PROJECT_NAME') || this.configService.get<string>('GCP_PROJECT_ID') || 'unknown';
    }

    public initTrace(incomingTraceId?: string): string {
        const traceId = incomingTraceId || uuidv4();

        this.cls.set('traceId', traceId);

        return traceId;
    }

    public getTraceId(): string | undefined {
        return this.cls.get('traceId');
    }
}
