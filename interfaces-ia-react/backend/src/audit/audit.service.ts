import { Injectable, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { readdir, readFile, stat } from 'node:fs/promises';
import { basename, isAbsolute, join, resolve } from 'node:path';
import type { Env } from '../config/env.js';
import { type AuditRow, parseAuditTsv } from './audit-log.js';

// Una bitácora encontrada en una de las carpetas configuradas.
export interface AuditLogSummary {
  // Identificador opaco: el navegador nunca manda una ruta de archivo.
  id: string;
  // Nombre de la carpeta del proyecto.
  project: string;
  // Ruta del archivo dentro del proyecto, por ejemplo "decisions.tsv" o ".audit/login.tsv".
  file: string;
  rows: number;
  missingEvidence: number;
  // Fecha de la última fila, si la hay.
  lastTs: string | null;
}

export interface AuditLog extends AuditLogSummary {
  entries: AuditRow[];
}

// Busca y lee las bitácoras de pstack. Solo lee: nunca escribe en los proyectos.
@Injectable()
export class AuditService {
  private readonly dirs: string[];

  constructor(config: ConfigService<Env, true>) {
    this.dirs = config
      .get('PSTACK_AUDIT_DIRS', { infer: true })
      .split(',')
      .map((d) => d.trim())
      .filter(Boolean)
      .map((d) => (isAbsolute(d) ? d : resolve(process.cwd(), d)));
  }

  // Lista todas las bitácoras de todas las carpetas configuradas.
  async list(): Promise<AuditLogSummary[]> {
    const logs = await this.loadAll();
    return logs.map(({ entries: _entries, ...summary }) => summary);
  }

  // Una bitácora completa. Solo acepta ids que salieron de list(), nunca rutas.
  async get(id: string): Promise<AuditLog> {
    const log = (await this.loadAll()).find((l) => l.id === id);
    if (!log) throw new NotFoundException('No existe esa bitácora');
    return log;
  }

  private async loadAll(): Promise<AuditLog[]> {
    const logs: AuditLog[] = [];
    for (const [dirIndex, dir] of this.dirs.entries()) {
      for (const file of await findLogFiles(dir)) {
        const entries = parseAuditTsv(await readFile(join(dir, file), 'utf8'));
        logs.push({
          id: `${dirIndex}-${file.replace(/[^A-Za-z0-9._-]/g, '_')}`,
          project: basename(dir),
          file,
          rows: entries.length,
          missingEvidence: entries.filter((e) => e.missingEvidence).length,
          lastTs: entries.at(-1)?.ts || null,
          entries,
        });
      }
    }
    return logs;
  }
}

// decisions.tsv en la raíz del proyecto y cada .tsv dentro de .audit/.
async function findLogFiles(dir: string): Promise<string[]> {
  const files: string[] = [];
  if (await isFile(join(dir, 'decisions.tsv'))) files.push('decisions.tsv');
  try {
    for (const name of (await readdir(join(dir, '.audit'))).sort()) {
      if (name.endsWith('.tsv') && (await isFile(join(dir, '.audit', name))))
        files.push(`.audit/${name}`);
    }
  } catch {
    // Sin carpeta .audit: no hay más bitácoras.
  }
  return files;
}

async function isFile(path: string): Promise<boolean> {
  try {
    return (await stat(path)).isFile();
  } catch {
    return false;
  }
}
