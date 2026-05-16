import { InjectQueue } from '@nestjs/bullmq';
import {
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Queue } from 'bullmq';

import type {
  ImportJobError,
  ImportJobState,
  ImportJobStatus,
} from '@workspace/types';

import { SupabaseService } from '../auth/supabase.service';

type ImportStatusResponse = ImportJobStatus & {
  failedReason?: string;
};

@Injectable()
export class ImportService {
  constructor(
    @InjectQueue('csv-import') private readonly queue: Queue,
    private readonly supabase: SupabaseService,
    private readonly config: ConfigService,
  ) {}

  async enqueue(buffer: Buffer, originalName: string): Promise<string> {
    const bucket = this.config.getOrThrow<string>('SUPABASE_STORAGE_BUCKET');
    const storagePath = `imports/${Date.now()}-${originalName.replace(/[^\w.\-]+/g, '_')}`;

    const { error } = await this.supabase.storage
      .from(bucket)
      .upload(storagePath, buffer, { contentType: 'text/csv', upsert: false });

    if (error) {
      throw new InternalServerErrorException(
        `Failed to upload file: ${error.message}`,
      );
    }

    const job = await this.queue.add(
      'process-csv',
      { storagePath, originalName },
      {
        removeOnComplete: { age: 60 * 60 * 24, count: 100 },
        removeOnFail: { age: 60 * 60 * 24 * 7, count: 100 },
      },
    );
    return String(job.id);
  }

  async getStatus(jobId: string): Promise<ImportStatusResponse> {
    const job = await this.queue.getJob(jobId);
    if (!job) {
      throw new NotFoundException(`Job ${jobId} not found`);
    }

    const rawState = await job.getState();
    const state = this.mapState(rawState);
    const progress = job.progress;
    const p =
      typeof progress === 'object' && progress !== null
        ? (progress as Record<string, unknown>)
        : {};

    return {
      jobId,
      state,
      processed: Number(p.processed ?? 0),
      total: Number(p.total ?? 0),
      failed: Number(p.failed ?? 0),
      errors: (p.errors as ImportJobError[]) ?? [],
      failedReason: state === 'failed' ? job.failedReason : undefined,
    };
  }

  private mapState(raw: string): ImportJobState {
    const map: Record<string, ImportJobState> = {
      waiting: 'waiting',
      delayed: 'delayed',
      paused: 'waiting',
      active: 'active',
      completed: 'completed',
      failed: 'failed',
    };
    return map[raw] ?? 'waiting';
  }
}
