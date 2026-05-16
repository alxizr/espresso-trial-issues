import { Global, Module } from "@nestjs/common"
import { ConfigService } from "@nestjs/config"

import { createDrizzleClient } from "../db"

export const DRIZZLE_CLIENT = "DRIZZLE_CLIENT"

@Global()
@Module({
  providers: [
    {
      provide: DRIZZLE_CLIENT,
      inject: [ConfigService],
      useFactory: (config: ConfigService) =>
        createDrizzleClient(config.getOrThrow<string>("DATABASE_URL")),
    },
  ],
  exports: [DRIZZLE_CLIENT],
})
export class DatabaseModule {}
