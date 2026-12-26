import type { Skill } from './skill.types.js';

// Lee un archivo SKILL.md: un bloque de frontmatter entre "---" y el cuerpo.
// Devuelve null si el archivo no tiene el formato esperado.
export function parseSkillFile(
  content: string,
  fallbackName: string,
): Skill | null {
  // Normaliza saltos de línea de Windows para que el resto sea simple.
  const text = content.replace(/\r\n/g, '\n');
  // El frontmatter va al principio, entre dos líneas "---".
  const match = /^---\n([\s\S]*?)\n---\n?([\s\S]*)$/.exec(text);
  if (!match) return null;
  const [, header, body] = match;

  // Solo necesitamos claves simples de una línea ("clave: valor").
  const fields = new Map<string, string>();
  for (const line of header.split('\n')) {
    const pair = /^([A-Za-z0-9_-]+):\s*(.*)$/.exec(line);
    if (!pair) continue;
    // Quita comillas simples o dobles alrededor del valor.
    fields.set(pair[1], pair[2].trim().replace(/^(['"])(.*)\1$/, '$2'));
  }

  const instructions = body.trim();
  // Una skill sin instrucciones no sirve para lanzar nada.
  if (!instructions) return null;

  return {
    name: fields.get('name') || fallbackName,
    description: fields.get('description') || '',
    instructions,
  };
}
