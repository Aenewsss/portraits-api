import { DataSource, DataSourceOptions } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import { ConfigModule } from '@nestjs/config';

export const getDataSourceOptions = (configService?: ConfigService): DataSourceOptions => {
  return {
    type: 'postgres',
    host: configService.getOrThrow<string>('DB_HOST'),
    port: configService.getOrThrow<number>('DB_PORT') || 5432,
    username: configService.getOrThrow<string>('DB_USER'),
    password: configService.getOrThrow<string>('DB_PASS'),
    database: configService.getOrThrow<string>('DB_NAME'),
    schema: configService.getOrThrow<string>('DB_SCHEMA'),
    entities: [__dirname + '/../../**/*.entity.{js,ts}'],
    migrations: [__dirname + '/migrations/*.{ts,js}'],
    ssl: configService.get<boolean>('DB_SSL') === true ? { rejectUnauthorized: false } : false,
    logging: false,
    migrationsRun: false,
    synchronize: false,
  };
};

ConfigModule.forRoot();
const configService = new ConfigService();

const dataSource = new DataSource(getDataSourceOptions(configService));
export default dataSource;
