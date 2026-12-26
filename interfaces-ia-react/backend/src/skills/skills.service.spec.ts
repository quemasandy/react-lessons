import { NotFoundException } from '@nestjs/common';
import type { ConfigService } from '@nestjs/config';
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { Env } from '../config/env.js';
import { SkillsService } from './skills.service.js';

describe('SkillsService', () => {
  let dir: string;
  let service: SkillsService;

  beforeEach(async () => {
    // Una carpeta temporal con dos skills válidas y una carpeta que no es skill.
    dir = await mkdtemp(join(tmpdir(), 'skills-'));
    for (const [name, body] of [
      ['zeta', '---\nname: zeta\ndescription: Última\n---\nZ'],
      ['alfa', '---\nname: alfa\ndescription: Primera\n---\nA'],
    ]) {
      await mkdir(join(dir, name));
      await writeFile(join(dir, name, 'SKILL.md'), body);
    }
    await mkdir(join(dir, 'sin-skill'));
    // Un ConfigService mínimo que solo responde la carpeta.
    const config = { get: () => dir } as unknown as ConfigService<Env, true>;
    service = new SkillsService(config);
  });

  afterEach(() => rm(dir, { recursive: true, force: true }));

  it('lista las skills ordenadas y sin instrucciones', async () => {
    expect(await service.list()).toEqual([
      { name: 'alfa', description: 'Primera' },
      { name: 'zeta', description: 'Última' },
    ]);
  });

  it('devuelve una skill con sus instrucciones', async () => {
    expect((await service.get('alfa')).instructions).toBe('A');
  });

  it('responde 404 si la skill no existe', async () => {
    await expect(service.get('no-existe')).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });

  it('devuelve una lista vacía si la carpeta no existe', async () => {
    const config = { get: () => join(dir, 'nada') } as unknown as ConfigService<
      Env,
      true
    >;
    expect(await new SkillsService(config).list()).toEqual([]);
  });
});
