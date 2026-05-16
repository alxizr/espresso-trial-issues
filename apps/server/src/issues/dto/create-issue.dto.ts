import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger"
import { IsIn, IsNotEmpty, IsOptional, IsString, MaxLength } from "class-validator"

import type { Severity, Status } from "@workspace/types"

const SEVERITIES: Severity[] = ["minor", "major", "critical"]
const STATUSES: Status[] = ["open", "in_progress", "resolved"]

export class CreateIssueDto {
  @ApiProperty({ example: "Missing consent form" })
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  title!: string

  @ApiProperty({ example: "Consent form not in file for patient 003" })
  @IsString()
  @IsNotEmpty()
  description!: string

  @ApiProperty({ example: "Site-101" })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  site!: string

  @ApiProperty({ enum: SEVERITIES })
  @IsIn(SEVERITIES)
  severity!: Severity

  @ApiPropertyOptional({ enum: STATUSES })
  @IsIn(STATUSES)
  @IsOptional()
  status?: Status
}
