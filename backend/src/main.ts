import "dotenv/config";
import { ValidationPipe } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import { AppModule } from "./app.module";

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Solo el frontend puede llamar a la API desde el navegador. Con la API en
  // una red local, un CORS abierto dejaría que cualquier web que visite un
  // miembro de la casa hablara con ella y leyera las respuestas.
  const origenes = (process.env.FRONTEND_ORIGIN ?? "http://localhost:3000")
    .split(",")
    .map((o) => o.trim())
    .filter(Boolean);
  app.enableCors({ origin: origenes, methods: ["GET", "POST", "PUT", "PATCH", "DELETE"] });
  app.setGlobalPrefix("api");
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
  // Variable propia (API_PORT): "PORT" a secas puede venir heredada del
  // entorno del frontend y provocar un choque de puertos.
  const port = process.env.API_PORT ?? 4000;
  await app.listen(port);
  console.log(`🧠 Memoria Kids API lista en http://localhost:${port}/api`);
}

bootstrap();
