import { validate } from 'class-validator';

import { CreateIssueDto } from './create-issue.dto';

describe('CreateIssueDto validation', () => {
  it('should reject missing required values', async () => {
    const dto = new CreateIssueDto();
    dto.title = '';
    dto.description = '';
    dto.site = '';
    dto.severity = 'minor';

    const errors = await validate(dto);

    expect(errors.some((error) => error.property === 'title')).toBe(true);
    expect(errors.some((error) => error.property === 'description')).toBe(true);
    expect(errors.some((error) => error.property === 'site')).toBe(true);
  });

  it('should accept a valid payload', async () => {
    const dto = new CreateIssueDto();
    dto.title = 'Missing consent form';
    dto.description = 'Consent form not in file for patient 003';
    dto.severity = 'major';
    dto.site = 'Site-101';

    const errors = await validate(dto);

    expect(errors).toHaveLength(0);
  });

  it('should reject an unsupported severity', async () => {
    const dto = new CreateIssueDto();
    dto.title = 'Missing consent form';
    dto.description = 'Consent form not in file for patient 003';
    dto.site = 'Site-101';
    dto.severity = 'blocker' as never;

    const errors = await validate(dto);

    expect(errors.some((error) => error.property === 'severity')).toBe(true);
  });
});
