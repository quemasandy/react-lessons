// Lectura de la bitácora de decisiones de pstack (skill show-me-your-work):
// un TSV con las columnas ts, phase, decision, why, evidence y result.

export interface AuditRow {
  ts: string;
  phase: string;
  decision: string;
  why: string;
  evidence: string;
  result: string;
  // true si la fila no apunta a ninguna evidencia: pstack pide que cada decisión la tenga.
  missingEvidence: boolean;
}

const COLUMNS = [
  'ts',
  'phase',
  'decision',
  'why',
  'evidence',
  'result',
] as const;

// Convierte el texto del TSV en filas. Usa la cabecera para ubicar cada columna,
// así funciona aunque cambien de orden. Sin cabecera, asume el orden de pstack.
export function parseAuditTsv(content: string): AuditRow[] {
  const lines = content
    .replace(/\r\n/g, '\n')
    .split('\n')
    .filter((l) => l.trim() !== '');
  if (lines.length === 0) return [];

  const header = lines[0].split('\t').map((h) => h.trim().toLowerCase());
  const hasHeader = header.includes('decision');
  const index = Object.fromEntries(
    COLUMNS.map((col, i) => [col, hasHeader ? header.indexOf(col) : i]),
  ) as Record<(typeof COLUMNS)[number], number>;

  return (hasHeader ? lines.slice(1) : lines).map((line) => {
    const cells = line.split('\t');
    const cell = (col: (typeof COLUMNS)[number]) =>
      index[col] >= 0 ? (cells[index[col]] ?? '').trim() : '';
    const evidence = cell('evidence');
    return {
      ts: cell('ts'),
      phase: cell('phase'),
      decision: cell('decision'),
      why: cell('why'),
      evidence,
      result: cell('result'),
      missingEvidence: evidence === '',
    };
  });
}
