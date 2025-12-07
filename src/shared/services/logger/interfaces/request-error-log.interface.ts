import { LogMetadata } from './log-metadata.interface';

export interface RequestErrorLog {
    path?: string;
    method?: string;
    body?: any;
    query?: any;
    headers?: Record<string, string>;
    error: string;
    stack?: string;
    statusCode?: number;
    userId?: string;
    metadata?: LogMetadata;
}
