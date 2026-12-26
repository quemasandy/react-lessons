import { parseAuditTsv } from './audit-log.js';

describe('parseAuditTsv', () => {
  it('lee las columnas de pstack y marca las filas sin evidencia', () => {
    const rows = parseAuditTsv(
      'ts\tphase\tdecision\twhy\tevidence\tresult\n' +
        '2026-12-20T09:00:00Z\tframe\tcontó la obra\tsaber el tamaño\tcommit abc\tlisto\n' +
        '2026-12-20T10:00:00Z\tfix\taprobó el arreglo\tla prueba pasa\t\ttests green\n',
    );
    expect(rows).toHaveLength(2);
    expect(rows[0]).toMatchObject({
      phase: 'frame',
      evidence: 'commit abc',
      missingEvidence: false,
    });
    expect(rows[1]).toMatchObject({
      result: 'tests green',
      missingEvidence: true,
    });
  });

  it('usa la cabecera aunque las columnas cambien de orden', () => {
    const rows = parseAuditTsv(
      'decision\tts\tevidence\nhizo algo\t2026-01-01\tpr 12\n',
    );
    expect(rows[0]).toMatchObject({
      decision: 'hizo algo',
      ts: '2026-01-01',
      evidence: 'pr 12',
      why: '',
    });
  });

  it('acepta un archivo sin cabecera y líneas de Windows', () => {
    const rows = parseAuditTsv('t\tp\td\tw\te\tr\r\n');
    expect(rows[0]).toMatchObject({ ts: 't', decision: 'd', result: 'r' });
  });

  it('devuelve una lista vacía para un archivo vacío', () => {
    expect(parseAuditTsv('\n\n')).toEqual([]);
  });
});
