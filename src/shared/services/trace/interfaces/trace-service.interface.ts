export const TRACE_SERVICE_TOKEN = Symbol('ITraceService');

export interface ITraceService {
  initTrace(incomingTraceId?: string): string;
  getTraceId(): string | undefined;
}
