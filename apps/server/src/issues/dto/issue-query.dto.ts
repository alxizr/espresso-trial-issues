import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import { IsIn, IsInt, IsOptional, IsString, Max, Min } from 'class-validator';

import type { Severity, Status } from '@workspace/types';

const SEVERITIES: Severity[] = ['minor', 'major', 'critical'];
const STATUSES: Status[] = ['open', 'in_progress', 'resolved'];

const SORT_FIELDS = ['createdAt', 'title', 'severity', 'status', 'id', 'site'];
const SORT_ORDERS = ['asc', 'desc'];

function parseCsv(value: unknown): string[] | undefined {
  if (value === undefined || value === null || value === '') return undefined;
  const values = Array.isArray(value) ? value : String(value).split(',');
  const parsed = values.map((v) => String(v).trim()).filter(Boolean);
  return parsed.length ? [...new Set(parsed)] : undefined;
}

export class IssueQueryDto {
  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  search?: string;

  @ApiPropertyOptional({ enum: STATUSES, isArray: true })
  @Transform(({ value }) => parseCsv(value))
  @IsIn(STATUSES, { each: true })
  @IsOptional()
  status?: Status[];

  @ApiPropertyOptional({ enum: SEVERITIES, isArray: true })
  @Transform(({ value }) => parseCsv(value))
  @IsIn(SEVERITIES, { each: true })
  @IsOptional()
  severity?: Severity[];

  @ApiPropertyOptional({ default: 1 })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @IsOptional()
  page: number = 1;

  @ApiPropertyOptional({ default: 20 })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  @IsOptional()
  limit: number = 20;

  @ApiPropertyOptional({ enum: SORT_FIELDS })
  @IsIn(SORT_FIELDS)
  @IsOptional()
  sortBy?: string;

  @ApiPropertyOptional({ enum: SORT_ORDERS })
  @IsIn(SORT_ORDERS)
  @IsOptional()
  sortOrder?: 'asc' | 'desc';
}
