import { validate } from 'class-validator';

import { UpdateIssueDto } from './update-issue.dto';

describe('UpdateIssueDto validation', () => {
  it('should reject null fields instead of treating them as optional', async () => {
    const dto = new UpdateIssueDto();
    dto.title = null as never;

    const errors = await validate(dto);

    expect(errors.some((error) => error.property === 'title')).toBe(true);
  });

  it('should reject an empty site when site is provided', async () => {
    const dto = new UpdateIssueDto();
    dto.site = '';

    const errors = await validate(dto);

    expect(errors.some((error) => error.property === 'site')).toBe(true);
  });
});
