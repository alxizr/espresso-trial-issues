import { buildIssueInsertFromCsvRow } from './import.processor';

describe('buildIssueInsertFromCsvRow', () => {
  it('should build an insert record using the CSV createdAt value', () => {
    const result = buildIssueInsertFromCsvRow({
      title: 'Missing consent form',
      description: 'Consent form not in file for patient 003',
      site: 'Site-101',
      severity: 'major',
      status: 'in_progress',
      createdAt: '2024-03-10T12:30:00.000Z',
    });

    expect(result.ok).toBe(true);
    if (!result.ok) return;

    expect(result.record).toMatchObject({
      title: 'Missing consent form',
      description: 'Consent form not in file for patient 003',
      site: 'Site-101',
      severity: 'major',
      status: 'in_progress',
      createdAt: new Date('2024-03-10T12:30:00.000Z'),
    });
    expect(result.record).not.toHaveProperty('updatedAt');
  });

  it('should reject rows without a valid CSV createdAt value', () => {
    const result = buildIssueInsertFromCsvRow({
      title: 'Missing consent form',
      description: 'Consent form not in file for patient 003',
      site: 'Site-101',
      severity: 'major',
      status: 'open',
    });

    expect(result).toEqual({
      ok: false,
      message: 'createdAt is required and must be a valid date',
    });
  });
});
