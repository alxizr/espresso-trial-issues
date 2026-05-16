import { Controller, Get, Inject } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ApiTags } from '@nestjs/swagger';
import { sql } from 'drizzle-orm';
import Redis from 'ioredis';

import { Public } from '../common/decorators/public.decorator';
import { DRIZZLE_CLIENT } from '../database/database.module';
import type { DrizzleClient } from '../db';

type DependencyCheck = {
  status: 'ok' | 'error';
  message?: string;
};

@ApiTags('health')
@Controller()
export class HealthController {
  constructor(
    @Inject(DRIZZLE_CLIENT) private readonly db: DrizzleClient,
    private readonly config: ConfigService,
  ) {}

  @Public()
  @Get('health')
  health() {
    return { status: 'ok', timestamp: new Date().toISOString() };
  }

  @Public()
  @Get('ready')
  async ready() {
    const checks = {
      database: await this.checkDatabase(),
      redis: await this.checkRedis(),
    };
    const status = Object.values(checks).every((check) => check.status === 'ok')
      ? 'ok'
      : 'degraded';

    return { status, checks, timestamp: new Date().toISOString() };
  }

  private async checkDatabase(): Promise<DependencyCheck> {
    try {
      await this.db.execute(sql`select 1`);
      return { status: 'ok' };
    } catch (error) {
      return {
        status: 'error',
        message:
          error instanceof Error ? error.message : 'Database check failed',
      };
    }
  }

  private async checkRedis(): Promise<DependencyCheck> {
    const redis = new Redis(this.config.getOrThrow<string>('REDIS_URL'), {
      connectTimeout: 2_000,
      enableOfflineQueue: false,
      lazyConnect: true,
      maxRetriesPerRequest: 1,
    });

    try {
      await redis.connect();
      await redis.ping();
      return { status: 'ok' };
    } catch (error) {
      return {
        status: 'error',
        message: error instanceof Error ? error.message : 'Redis check failed',
      };
    } finally {
      redis.disconnect();
    }
  }
}
