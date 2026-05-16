import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';

import { IssuesService } from './issues.service';
import { CreateIssueDto } from './dto/create-issue.dto';
import { IssueQueryDto } from './dto/issue-query.dto';
import { UpdateIssueDto } from './dto/update-issue.dto';

@ApiTags('issues')
@ApiBearerAuth()
@Controller('issues')
export class IssuesController {
  constructor(private readonly issuesService: IssuesService) {}

  @Patch(':id/resolve')
  @ApiOperation({ summary: 'Mark issue resolved' })
  resolve(@Param('id', ParseIntPipe) id: number) {
    return this.issuesService.resolve(id);
  }

  @Get()
  @ApiOperation({ summary: 'List issues' })
  findAll(@Query() query: IssueQueryDto) {
    return this.issuesService.findAll(query);
  }

  @Post()
  @ApiOperation({ summary: 'Create issue' })
  create(@Body() body: CreateIssueDto) {
    return this.issuesService.create(body);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get issue by id' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.issuesService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update issue' })
  update(@Param('id', ParseIntPipe) id: number, @Body() body: UpdateIssueDto) {
    return this.issuesService.update(id, body);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete issue' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.issuesService.remove(id);
  }
}
