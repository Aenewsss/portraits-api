import { Global, Module } from '@nestjs/common';
import { LOGGER_SERVICE_TOKEN } from 'src/shared/services/logger/interfaces/logger-service.interface';
import { LoggerService } from 'src/shared/services/logger/logger.service';

@Global()
@Module({
  providers: [
    {
      provide: LOGGER_SERVICE_TOKEN,
      useClass: LoggerService,
    },
    LoggerService,
  ],
  exports: [LOGGER_SERVICE_TOKEN],
})
export class LoggerModule {}
