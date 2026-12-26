# 0007 · Las skills se leen de una carpeta configurable

- **Estado:** aceptada
- **Fecha:** 2026-12-26
- **Quién decidió:** propuesta

## Contexto

Cada skill de pstack es una carpeta con un `SKILL.md`: un frontmatter con `name` y `description` y, debajo, las instrucciones. pstack es de código abierto (licencia MIT) y vive en el repositorio `cursor/plugins`. El panel tiene que funcionar también sin descargarlo.

## Decisión

- `SkillsService` lee la carpeta de `PSTACK_SKILLS_DIR` en cada petición, así una skill nueva aparece sin reiniciar.
- Por defecto apunta a `backend/skills-de-ejemplo/`, con tres skills escritas para este proyecto (no son copias de pstack).
- `backend/scripts/descargar-pstack.sh` descarga solo la carpeta `pstack` del repositorio público en `backend/.pstack/`, que está en `.gitignore`. Así el repo no guarda una copia de pstack.
- El navegador solo recibe el nombre y la descripción. Las instrucciones se quedan en el backend.

## Consecuencias

- Toda la lectura del formato de pstack está en `skill-file.ts` y `skills.service.ts`. Si pstack cambia su formato, se toca solo ahí.
- Comprobado con pstack 0.15.51: el panel lista sus skills y lanza `sharpen`.
