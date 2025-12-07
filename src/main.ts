import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { ValidationPipe } from '@nestjs/common';
import { LoggerService } from './shared/services/logger/logger.service';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  const logger = app.get(LoggerService);

  app.setGlobalPrefix('v1');
  app.enableCors();

  const config = new DocumentBuilder()
    .setTitle('Notifications API')
    .setDescription('API de notificações')
    .setVersion('1.0')
    .addBearerAuth()
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('docs', app, document);

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
    }),
  );

  if (process.env.NODE_ENV === 'production') {
    app.enableCors({
      origin: [process.env.CORS_ALLOW_LIST],
      methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
      credentials: true,
    });
  }

  const port = process.env.PORT || 3000;
  await app.listen(port, async () => {
    logger.info(`----Application listening on port ${port}-----`);
  });
}
bootstrap();
