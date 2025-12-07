export interface LogMetadata {
    [key: string]: any;
    traceId?: string;
    spanId?: string;
    userId?: string;
    requestId?: string;
}
