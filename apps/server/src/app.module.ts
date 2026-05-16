import { BullModule } from "@nestjs/bullmq"
import { Module } from "@nestjs/common"
import { ConfigModule, ConfigService } from "@nestjs/config"
import { APP_GUARD } from "@nestjs/core"
import { ThrottlerGuard, ThrottlerModule } from "@nestjs/throttler"
import Redis from "ioredis"
import { LoggerModule } from "nestjs-pino"

import { AuthModule } from "./auth/auth.module"
import { JwtAuthGuard } from "./common/guards/jwt-auth.guard"
import { envValidationSchema } from "./config/env.validation"
import { DashboardModule } from "./dashboard/dashboard.module"
import { DatabaseModule } from "./database/database.module"
import { HealthController } from "./health/health.controller"
import { ImportModule } from "./import/import.module"
import { IssuesModule } from "./issues/issues.module"

@Module({
  imports: [
    LoggerModule.forRoot({
      pinoHttp: {
        transport:
          process.env.NODE_ENV !== "production"
            ? { target: "pino-pretty", options: { singleLine: true, colorize: true } }
            : undefined,
      },
    }),
    ConfigModule.forRoot({
      isGlobal: true,
      validationSchema: envValidationSchema,
      envFilePath: [".env", ".env.local"],
    }),
    ThrottlerModule.forRoot([{ name: "default", ttl: 60_000, limit: 100 }]),
    BullModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        connection: new Redis(config.getOrThrow<string>("REDIS_URL"), {
          maxRetriesPerRequest: null,
        }),
      }),
    }),
    DatabaseModule,
    AuthModule,
    IssuesModule,
    DashboardModule,
    ImportModule,
  ],
  controllers: [HealthController],
  providers: [
    { provide: APP_GUARD, useClass: ThrottlerGuard },
    { provide: APP_GUARD, useClass: JwtAuthGuard },
  ],
})
export class AppModule {}
