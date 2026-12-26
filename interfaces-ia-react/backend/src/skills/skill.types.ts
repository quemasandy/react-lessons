// Lo que el panel muestra de una skill en el catálogo.
export interface SkillSummary {
  // Nombre corto, el mismo que usa pstack (por ejemplo "sharpen").
  name: string;
  // Una línea que dice para qué sirve, tomada del frontmatter.
  description: string;
}

// Una skill completa: el resumen más las instrucciones que van al modelo.
export interface Skill extends SkillSummary {
  // Texto de SKILL.md después del frontmatter.
  instructions: string;
}
