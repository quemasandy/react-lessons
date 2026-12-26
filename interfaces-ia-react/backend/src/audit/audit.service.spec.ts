import { NotFoundException } from '@nestjs/common';
import type { ConfigService } from '@nestjs/config';
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { Env } from '../config/env.js';
import { AuditService } from './audit.service.js';

describe('AuditService', () => {
  let dir: string;
  let service: AuditService;
  const header = 'ts\tphase\tdecision\twhy\tevidence\tresult\n';

  beforeEach(async () => {
    // Un proyecto con decisions.tsv y otra bitácora en .audit/.
    dir = await mkdtemp(join(tmpdir(), 'proyecto-'));
    await writeFile(
      join(dir, 'decisions.tsv'),
      `${header}2026-01-01\tf\td\tw\tcommit 1\tok\n`,
    );
    await mkdir(join(dir, '.audit'));
    await writeFile(
      join(dir, '.audit', 'login.tsv'),
      `${header}2026-01-02\tf\td\tw\t\tok\n`,
    );
    await writeFile(join(dir, '.audit', 'notas.txt'), 'no es una bitácora');
    const config = {
      get: () => `${dir}, ${join(dir, 'no-existe')}`,
    } as unknown as ConfigService<Env, true>;
    service = new AuditService(config);
  });

  afterEach(() => rm(dir, { recursive: true, force: true }));

  it('encuentra decisions.tsv y los .tsv de .audit/', async () => {
    const logs = await service.list();
    expect(logs.map((l) => l.file)).toEqual([
      'decisions.tsv',
      '.audit/login.tsv',
    ]);
    expect(logs[1]).toMatchObject({
      rows: 1,
      missingEvidence: 1,
      lastTs: '2026-01-02',
    });
  });

  it('devuelve una bitácora por su id y rechaza ids desconocidos', async () => {
    const [first] = await service.list();
    expect((await service.get(first.id)).entries[0].evidence).toBe('commit 1');
    await expect(service.get('../../etc/passwd')).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });
});
