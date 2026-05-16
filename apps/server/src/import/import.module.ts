import { BullModule } from '@nestjs/bullmq';
import { Module } from '@nestjs/common';
import { MulterModule } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';

import { AuthModule } from '../auth/auth.module';

import { ImportController } from './import.controller';
import { ImportProcessor } from './import.processor';
import { ImportService } from './import.service';

const MAX_CSV_SIZE_BYTES = 25 * 1024 * 1024;

@Module({
  imports: [
    AuthModule,
    BullModule.registerQueue({ name: 'csv-import' }),
    MulterModule.register({
      storage: memoryStorage(),
      limits: { fileSize: MAX_CSV_SIZE_BYTES, files: 1 },
      fileFilter: (_req, file, cb) => {
        const allowed = [
          'text/csv',
          'application/vnd.ms-excel',
          'text/plain',
          'application/octet-stream',
        ];
        const ok =
          allowed.includes(file.mimetype) ||
          file.originalname.toLowerCase().endsWith('.csv');
        cb(null, ok);
      },
    }),
  ],
  controllers: [ImportController],
  providers: [ImportService, ImportProcessor],
})
export class ImportModule {}
