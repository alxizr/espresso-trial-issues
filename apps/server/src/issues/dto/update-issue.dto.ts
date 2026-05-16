import { ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsIn,
  IsNotEmpty,
  IsString,
  MaxLength,
  ValidateIf,
} from 'class-validator';

import type { Severity, Status } from '@workspace/types';

const SEVERITIES: Severity[] = ['minor', 'major', 'critical'];
const STATUSES: Status[] = ['open', 'in_progress', 'resolved'];

export class UpdateIssueDto {
  @ApiPropertyOptional({ example: 'Missing consent form' })
  @ValidateIf((_object, value) => value !== undefined)
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  title?: string;

  @ApiPropertyOptional({ example: 'Consent form not in file for patient 003' })
  @ValidateIf((_object, value) => value !== undefined)
  @IsString()
  @IsNotEmpty()
  description?: string;

  @ApiPropertyOptional({ example: 'Site-101' })
  @ValidateIf((_object, value) => value !== undefined)
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  site?: string;

  @ApiPropertyOptional({ enum: SEVERITIES })
  @ValidateIf((_object, value) => value !== undefined)
  @IsIn(SEVERITIES)
  severity?: Severity;

  @ApiPropertyOptional({ enum: STATUSES })
  @ValidateIf((_object, value) => value !== undefined)
  @IsIn(STATUSES)
  status?: Status;
}
