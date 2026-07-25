import "dotenv/config";
import { ValidationPipe } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import { AppModule } from "./app.module";

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.enableCors(); // el panel admin (Next.js, puerto 3000) consume esta API
  app.setGlobalPrefix("api");
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
  // Variable propia (API_PORT): "PORT" a secas puede venir heredada del
  // entorno del frontend y provocar un choque de puertos.
  const port = process.env.API_PORT ?? 4000;
  await app.listen(port);
  console.log(`🧠 Memoria Kids API lista en http://localhost:${port}/api`);
}

bootstrap();
