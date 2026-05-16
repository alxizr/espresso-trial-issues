import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import {
  and,
  asc,
  count,
  desc,
  eq,
  ilike,
  inArray,
  or,
  SQL,
} from 'drizzle-orm';

import type { Issue, PaginatedIssues } from '@workspace/types';
import { DRIZZLE_CLIENT } from '../database/database.module';
import type { DrizzleClient } from '../db';
import { issues } from '../db/schema';

import { CreateIssueDto } from './dto/create-issue.dto';
import { IssueQueryDto } from './dto/issue-query.dto';
import { UpdateIssueDto } from './dto/update-issue.dto';

function toIssue(row: typeof issues.$inferSelect): Issue {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    site: row.site,
    severity: row.severity,
    status: row.status,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

function escapeSearchTerm(term: string) {
  return term.replace(/[%_]/g, (match) => `\\${match}`);
}

@Injectable()
export class IssuesService {
  constructor(@Inject(DRIZZLE_CLIENT) private readonly db: DrizzleClient) {}

  async findAll(query: IssueQueryDto): Promise<PaginatedIssues> {
    const parts: SQL[] = [];
    if (query.search) {
      const term = `%${escapeSearchTerm(query.search)}%`;
      parts.push(
        or(ilike(issues.title, term), ilike(issues.description, term)) as SQL,
      );
    }
    if (query.status?.length) {
      parts.push(inArray(issues.status, query.status));
    }
    if (query.severity?.length) {
      parts.push(inArray(issues.severity, query.severity));
    }
    const where = parts.length ? and(...parts) : undefined;

    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const offset = (page - 1) * limit;

    const sortField =
      query.sortBy === 'id'
        ? issues.id
        : query.sortBy === 'site'
          ? issues.site
          : query.sortBy === 'createdAt'
            ? issues.createdAt
            : query.sortBy === 'title'
              ? issues.title
              : query.sortBy === 'severity'
                ? issues.severity
                : query.sortBy === 'status'
                  ? issues.status
                  : issues.createdAt;

    const sortFn = query.sortOrder === 'asc' ? asc : desc;

    const [rows, countRows] = await Promise.all([
      this.db
        .select()
        .from(issues)
        .where(where)
        .orderBy(sortFn(sortField))
        .limit(limit)
        .offset(offset),
      this.db.select({ total: count() }).from(issues).where(where),
    ]);

    const total = Number(countRows[0]?.total ?? 0);

    return {
      data: rows.map(toIssue),
      total,
      page,
      limit,
    };
  }

  async findOne(id: number): Promise<Issue> {
    const [row] = await this.db
      .select()
      .from(issues)
      .where(eq(issues.id, id))
      .limit(1);
    if (!row) {
      throw new NotFoundException(`Issue ${id} not found`);
    }
    return toIssue(row);
  }

  async create(dto: CreateIssueDto): Promise<Issue> {
    const [row] = await this.db
      .insert(issues)
      .values({
        title: dto.title,
        description: dto.description,
        site: dto.site,
        severity: dto.severity,
        status: dto.status ?? 'open',
      } as never)
      .returning();
    return toIssue(row);
  }

  async update(id: number, dto: UpdateIssueDto): Promise<Issue> {
    await this.findOne(id);
    const patch: Record<string, unknown> = {
      updatedAt: new Date(),
    };
    if (dto.title !== undefined) patch.title = dto.title;
    if (dto.description !== undefined) patch.description = dto.description;
    if (dto.site !== undefined) patch.site = dto.site;
    if (dto.severity !== undefined) patch.severity = dto.severity;
    if (dto.status !== undefined) patch.status = dto.status;

    const [row] = await this.db
      .update(issues)
      .set(patch as never)
      .where(eq(issues.id, id))
      .returning();
    return toIssue(row);
  }

  async remove(id: number): Promise<void> {
    await this.findOne(id);
    await this.db.delete(issues).where(eq(issues.id, id));
  }

  async resolve(id: number): Promise<Issue> {
    return this.update(id, { status: 'resolved' });
  }
}
