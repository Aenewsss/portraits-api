import { Global, Module, OnModuleInit, Inject } from '@nestjs/common';
import { DiscoveryService } from '@nestjs/core';
import { setupAxiosTraceInterceptor } from 'src/infra/interceptors/axios-trace.interceptor';
import { ILoggerService, LOGGER_SERVICE_TOKEN } from 'src/shared/services/logger/interfaces/logger-service.interface';
import { ITraceService, TRACE_SERVICE_TOKEN } from 'src/shared/services/trace/interfaces/trace-service.interface';
import { TraceService } from 'src/shared/services/trace/trace.service';

@Global()
@Module({
  providers: [
    DiscoveryService,
    {
      provide: TRACE_SERVICE_TOKEN,
      useClass: TraceService,
    },
    TraceService,
  ],
  exports: [TRACE_SERVICE_TOKEN, TraceService],
})
export class TraceModule implements OnModuleInit {
  constructor(
    @Inject(TRACE_SERVICE_TOKEN)
    private readonly traceService: ITraceService,
    @Inject(LOGGER_SERVICE_TOKEN)
    private readonly logger: ILoggerService,
    private readonly discovery: DiscoveryService,
  ) {}

  onModuleInit() {
    setupAxiosTraceInterceptor(this.traceService);

    if (process.env.NODE_ENV !== 'test') {
      this.applyGlobalTracing();
    }
  }

  private applyGlobalTracing() {
    const providers = this.discovery.getProviders();

    for (const wrapper of providers) {
      const instance = wrapper.instance;
      const metatype = wrapper.metatype;

      if (!instance || typeof instance !== 'object') continue;

      const className =
        wrapper.name || instance.constructor?.name || (typeof metatype === 'function' ? metatype.name : undefined);

      if (!className || typeof className !== 'string') continue;

      if (
        [
          'ModuleRef',
          'ApplicationConfig',
          'DataSource',
          'EntityManager',
          'Connection',
          'ClsService',
          'ClsPluginsHooksHost',
          'DiscoveryService',
          'Reflector',
          'JwtStrategy',
          'ConfigService',
          'TraceService',
          'LoggerService',
          'TraceModule',
          'TraceLoggingInterceptor',
          'JwtService',
        ].some((name) => className.includes(name))
      ) {
        continue;
      }

      const filePath = metatype?.toString?.() || '';
      if (filePath.includes('node_modules')) continue;

      const prototype = Object.getPrototypeOf(instance);
      if (!prototype) continue;

      const methods = Object.getOwnPropertyNames(prototype).filter(
        (m) => m !== 'constructor' && typeof instance[m] === 'function',
      );

      if (methods.length === 0) continue;

      for (const methodName of methods) {
        const originalMethod = instance[methodName].bind(instance);

        instance[methodName] = new Proxy(originalMethod, {
          apply: async (target, thisArg, args) => {
            const traceId = this.traceService.getTraceId() || this.traceService.initTrace();
            const layer = this.getLayerType(className);
            const context = `${className}.${methodName}`;
            const start = Date.now();

            const stack = this.traceService['cls'].get('contextStack') || [];
            stack.push(context);
            this.traceService['cls'].set('contextStack', stack);

            const logger = this.logger.setContext(context);

            if (className.includes('LoggerService')) {
              return target(...args);
            }

            logger.debug(`➡️ Entering ${layer}`, { traceId, args });

            try {
              const result = await target(...args);
              const duration = Date.now() - start;
              logger.debug(`⬅️ Exiting ${layer}`, { traceId, duration: `${duration}ms` });
              return result;
            } catch (error) {
              const duration = Date.now() - start;
              logger.error(`💥 Error in ${layer}`, {
                traceId,
                duration: `${duration}ms`,
                message: error.message,
              });
              throw error;
            } finally {
              stack.pop();
              const previousContext = stack[stack.length - 1];
              this.traceService['cls'].set('contextStack', stack);
              if (previousContext) {
                this.logger.setContext(previousContext);
              }
            }
          },
        });
      }
    }
  }

  private getLayerType(className: string): string {
    const lower = className.toLowerCase();
    if (lower.endsWith('controller')) return 'controller';
    if (lower.endsWith('service')) return 'service';
    if (lower.endsWith('repository')) return 'repository';
    if (lower.endsWith('guard')) return 'guard';
    if (lower.endsWith('interceptor')) return 'interceptor';
    if (lower.endsWith('gateway')) return 'gateway';
    return 'provider';
  }
}
