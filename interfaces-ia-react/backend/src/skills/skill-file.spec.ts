import { parseSkillFile } from './skill-file.js';

describe('parseSkillFile', () => {
  it('lee nombre, descripción e instrucciones de un SKILL.md', () => {
    const skill = parseSkillFile(
      '---\nname: sharpen\ndescription: "Hace la tarea más profunda."\ndisable-model-invocation: true\n---\n\nInstrucciones aquí.\n',
      'carpeta',
    );
    expect(skill).toEqual({
      name: 'sharpen',
      description: 'Hace la tarea más profunda.',
      instructions: 'Instrucciones aquí.',
    });
  });

  it('usa el nombre de la carpeta si el frontmatter no trae name', () => {
    const skill = parseSkillFile(
      '---\ndescription: algo\n---\ncuerpo',
      'mi-skill',
    );
    expect(skill?.name).toBe('mi-skill');
  });

  it('acepta saltos de línea de Windows', () => {
    const skill = parseSkillFile('---\r\nname: a\r\n---\r\ncuerpo\r\n', 'x');
    expect(skill?.instructions).toBe('cuerpo');
  });

  it('descarta archivos sin frontmatter o sin instrucciones', () => {
    expect(parseSkillFile('solo texto', 'x')).toBeNull();
    expect(parseSkillFile('---\nname: a\n---\n   \n', 'x')).toBeNull();
  });
});
