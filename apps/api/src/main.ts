import { Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app/app.module';
import { ConfigService } from '@nestjs/config';
import { validationPipe } from './common/pipes/validation-pipe';

const configService = new ConfigService();

async function bootstrap() {
  const app = await NestFactory.create(AppModule, { rawBody: true });

  app.enableCors({
    origin: configService.getOrThrow<string>('APP_URL'),
    credentials: true,
  });

  const port = configService.getOrThrow<number>('PORT');

  app.useGlobalPipes(validationPipe);

  await app.listen(port);

  Logger.log(`🚀 Application is running on: http://localhost:${port}`);
}

bootstrap();
