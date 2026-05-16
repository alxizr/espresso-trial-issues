import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Inject, Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Job } from 'bullmq';
import { parse } from 'csv-parse';
import { Readable } from 'stream';

import { CreateIssueSchema, type ImportJobError } from '@workspace/types';

import { SupabaseService } from '../auth/supabase.service';
import { DRIZZLE_CLIENT } from '../database/database.module';
import type { DrizzleClient } from '../db';
import { issues } from '../db/schema';

function parseCsvCreatedAt(value: unknown): Date | undefined {
  if (!value || !String(value).trim()) return undefined;
  const date = new Date(String(value));
  return Number.isNaN(date.getTime()) ? undefined : date;
}

type CsvIssueBuildResult =
  | { ok: true; record: typeof issues.$inferInsert }
  | { ok: false; message: string };

export function buildIssueInsertFromCsvRow(
  row: Record<string, unknown>,
): CsvIssueBuildResult {
  const parsed = CreateIssueSchema.safeParse(row);
  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.errors[0]?.message ?? 'Invalid row',
    };
  }

  const createdAt = parseCsvCreatedAt(row.createdAt);
  if (!createdAt) {
    return {
      ok: false,
      message: 'createdAt is required and must be a valid date',
    };
  }

  return {
    ok: true,
    record: {
      title: parsed.data.title,
      description: parsed.data.description,
      site: parsed.data.site,
      severity: parsed.data.severity,
      status: parsed.data.status,
      createdAt,
    } as typeof issues.$inferInsert,
  };
}

@Processor('csv-import')
@Injectable()
export class ImportProcessor extends WorkerHost {
  private readonly log = new Logger(ImportProcessor.name);

  constructor(
    @Inject(DRIZZLE_CLIENT) private readonly db: DrizzleClient,
    private readonly supabase: SupabaseService,
    private readonly config: ConfigService,
  ) {
    super();
  }

  async process(
    job: Job<{ storagePath: string; originalName: string }>,
  ): Promise<{
    processed: number;
    failed: number;
  }> {
    const { storagePath } = job.data;
    const bucket = this.config.getOrThrow<string>('SUPABASE_STORAGE_BUCKET');
    const BATCH = 500;
    const batch: (typeof issues.$inferInsert)[] = [];
    let rowIndex = 0;
    let processed = 0;
    let failed = 0;
    const errors: ImportJobError[] = [];

    try {
      const { data, error } = await this.supabase.storage
        .from(bucket)
        .createSignedUrl(storagePath, 3600);

      if (error || !data?.signedUrl) {
        throw new Error(error?.message ?? 'Could not get signed URL');
      }

      const response = await fetch(data.signedUrl);
      if (!response.ok || !response.body) {
        throw new Error(`Download failed: ${response.status}`);
      }

      const nodeReadable = Readable.fromWeb(
        response.body as import('stream/web').ReadableStream,
      );
      const parser = nodeReadable.pipe(
        parse({
          columns: true,
          skip_empty_lines: true,
          trim: true,
          bom: true,
        }),
      );

      const flush = async () => {
        if (!batch.length) return;
        await this.db.insert(issues).values(batch as never);
        processed += batch.length;
        batch.length = 0;
        await job.updateProgress({
          processed,
          failed,
          errors,
          total: rowIndex,
        });
      };

      for await (const row of parser as AsyncIterable<
        Record<string, unknown>
      >) {
        rowIndex++;
        const built = buildIssueInsertFromCsvRow(row);
        if ('message' in built) {
          failed++;
          errors.push({
            row: rowIndex,
            message: built.message,
          });
          continue;
        }

        batch.push(built.record);

        if (batch.length >= BATCH) {
          await flush();
        }
      }

      await flush();

      await job.updateProgress({ processed, failed, errors, total: rowIndex });
      return { processed, failed };
    } catch (e) {
      this.log.error(e);
      throw e;
    } finally {
      await this.supabase.storage
        .from(bucket)
        .remove([storagePath])
        .catch(() => undefined);
    }
  }
}
