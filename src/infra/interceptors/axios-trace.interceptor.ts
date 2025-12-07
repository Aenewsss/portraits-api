import axios from "axios";
import { ITraceService } from "src/shared/services/trace/interfaces/trace-service.interface";

export const setupAxiosTraceInterceptor = (trace: ITraceService) => {
  axios.interceptors.request.use((config) => {
    const traceId = trace.getTraceId();
    if (traceId) {
      config.headers['x-trace-id'] = traceId;
    }
    return config;
  });
};
