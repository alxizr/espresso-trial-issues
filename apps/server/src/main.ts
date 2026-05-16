import { ValidationPipe } from "@nestjs/common"
import { ConfigService } from "@nestjs/config"
import { NestFactory } from "@nestjs/core"
import { DocumentBuilder, SwaggerModule } from "@nestjs/swagger"
import helmet from "helmet" 
import { Logger } from "nestjs-pino"
import compression from "compression"

import { AppModule } from "./app.module"
import { HttpExceptionFilter } from "./common/filters/http-exception.filter"

async function bootstrap() {
  const app = await NestFactory.create(AppModule, { bufferLogs: true })
  app.useLogger(app.get(Logger))

  const config = app.get(ConfigService)

  app.use(helmet())
  app.use(compression())
  app.setGlobalPrefix("api")

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: { enableImplicitConversion: true },
    }),
  )
  app.useGlobalFilters(new HttpExceptionFilter())

  app.enableCors({ origin: config.get<string>("CORS_ORIGIN") ?? "http://localhost:5173" })

  if (config.get<string>("NODE_ENV") !== "production") {
    const swaggerConfig = new DocumentBuilder()
      .setTitle("Trial Issue Log API")
      .setDescription("Clinical trial site visit issue tracking")
      .setVersion("1.0")
      .addBearerAuth()
      .build()

    SwaggerModule.setup("docs", app, SwaggerModule.createDocument(app, swaggerConfig))
  }

  const port = Number(config.get<string>("API_PORT") ?? "3001")
  await app.listen(port)
}

bootstrap()
