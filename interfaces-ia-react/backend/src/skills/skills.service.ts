import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { readdir, readFile } from 'node:fs/promises';
import { isAbsolute, join, resolve } from 'node:path';
import type { Env } from '../config/env.js';
import { parseSkillFile } from './skill-file.js';
import type { Skill, SkillSummary } from './skill.types.js';

// Lee las skills de una carpeta: cada subcarpeta con un SKILL.md es una skill.
// Es la única pieza que sabe cómo guarda pstack sus skills en disco.
@Injectable()
export class SkillsService {
  private readonly logger = new Logger(SkillsService.name);
  // Ruta absoluta de la carpeta de skills.
  private readonly dir: string;

  constructor(config: ConfigService<Env, true>) {
    const configured = config.get('PSTACK_SKILLS_DIR', { infer: true });
    // Una ruta relativa se resuelve desde la carpeta donde se arrancó el backend.
    this.dir = isAbsolute(configured)
      ? configured
      : resolve(process.cwd(), configured);
  }

  // Devuelve el catálogo ordenado por nombre, sin las instrucciones.
  async list(): Promise<SkillSummary[]> {
    const skills = await this.loadAll();
    return skills.map(({ name, description }) => ({ name, description }));
  }

  // Devuelve una skill completa o un 404 si no existe.
  async get(name: string): Promise<Skill> {
    const skill = (await this.loadAll()).find((s) => s.name === name);
    if (!skill) throw new NotFoundException(`No existe la skill "${name}"`);
    return skill;
  }

  // Lee el disco en cada llamada: así una skill nueva aparece sin reiniciar.
  private async loadAll(): Promise<Skill[]> {
    let entries;
    try {
      entries = await readdir(this.dir, { withFileTypes: true });
    } catch {
      this.logger.warn(`No se pudo leer la carpeta de skills: ${this.dir}`);
      return [];
    }

    const skills: Skill[] = [];
    for (const entry of entries) {
      if (!entry.isDirectory()) continue;
      try {
        const content = await readFile(
          join(this.dir, entry.name, 'SKILL.md'),
          'utf8',
        );
        const skill = parseSkillFile(content, entry.name);
        if (skill) skills.push(skill);
      } catch {
        // Una carpeta sin SKILL.md no es una skill: se ignora.
      }
    }
    return skills.sort((a, b) => a.name.localeCompare(b.name));
  }
}
