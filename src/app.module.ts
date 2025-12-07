import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { UserModule } from './modules/user.module';
import { ClsModule } from 'nestjs-cls';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from './modules/auth.module';
import { LoggerModule } from './shared/modules/logger/logger.module';
import { TraceModule } from './shared/modules/trace/trace.module';
import { getDataSourceOptions } from './infra/database/data-source';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, cache: true }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: getDataSourceOptions,
    }),
    ClsModule.forRoot({
      global: true,
      middleware: { mount: true },
    }),
    AuthModule,
    LoggerModule,
    UserModule,
    TraceModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule { }
