import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';

import { IssueQueryDto } from './issue-query.dto';

describe('IssueQueryDto validation', () => {
  it('should transform comma-separated filters and numeric pagination', async () => {
    const dto = plainToInstance(IssueQueryDto, {
      status: 'open,resolved',
      severity: 'minor,critical',
      page: '2',
      limit: '50',
    });

    const errors = await validate(dto);

    expect(errors).toHaveLength(0);
    expect(dto.status).toEqual(['open', 'resolved']);
    expect(dto.severity).toEqual(['minor', 'critical']);
    expect(dto.page).toBe(2);
    expect(dto.limit).toBe(50);
  });
});
