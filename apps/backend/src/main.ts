import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.enableCors(); // keep this if you added it
  await app.listen(3002); // <-- change to 3002
}
bootstrap();
