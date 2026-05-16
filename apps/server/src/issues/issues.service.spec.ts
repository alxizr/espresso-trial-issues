import { IssuesService } from './issues.service';

describe('IssuesService', () => {
  it('should be defined', () => {
    expect(IssuesService).toBeDefined();
  });

  it('should let the database default createdAt for form-created issues', async () => {
    const returning = jest.fn().mockResolvedValue([
      {
        id: 1,
        title: 'Missing consent form',
        description: 'Consent form not in file for patient 003',
        site: 'Site-101',
        severity: 'major',
        status: 'open',
        createdAt: new Date('2024-03-10T12:30:00.000Z'),
        updatedAt: new Date('2024-03-10T12:30:00.000Z'),
      },
    ]);
    const values = jest.fn().mockReturnValue({ returning });
    const db = {
      insert: jest.fn().mockReturnValue({ values }),
    };
    const service = new IssuesService(db as never);

    await service.create({
      title: 'Missing consent form',
      description: 'Consent form not in file for patient 003',
      site: 'Site-101',
      severity: 'major',
      status: 'open',
    });

    const inserted = values.mock.calls[0]?.[0];
    expect(inserted).toMatchObject({
      title: 'Missing consent form',
      description: 'Consent form not in file for patient 003',
      site: 'Site-101',
      severity: 'major',
      status: 'open',
    });
    expect(inserted).not.toHaveProperty('createdAt');
    expect(inserted).not.toHaveProperty('updatedAt');
  });
});
