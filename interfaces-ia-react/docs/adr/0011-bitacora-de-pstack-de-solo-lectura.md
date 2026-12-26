# 0011 · Bitácora de pstack de solo lectura

- **Estado:** aceptada
- **Fecha:** 2026-12-26
- **Quién decidió:** propuesta, dentro de «entender» del plan

## Contexto

La skill `show-me-your-work` de pstack deja una bitácora: un TSV con una fila por decisión y las columnas `ts`, `phase`, `decision`, `why`, `evidence` y `result`. Vive en `decisions.tsv` en la carpeta de trabajo, o en `.audit/<tarea>.tsv` cuando hay varias corridas a la vez. Reseñas públicas reportan corridas aprobadas sin evidencia, y la especificación pide que eso nunca pase sin aviso (R12 y R13).

## Decisión

- `PSTACK_AUDIT_DIRS` lista las carpetas de proyectos donde buscar, separadas por comas. Por defecto apunta a `backend/bitacoras-de-ejemplo/`, con una bitácora inventada que tiene una fila sin evidencia a propósito.
- El backend busca `decisions.tsv` y `.audit/*.tsv` en cada carpeta, y **solo lee**: nunca escribe en los proyectos.
- El navegador nunca manda una ruta de archivo. Recibe ids opacos de `GET /api/audit-logs` y pide una bitácora con `GET /api/audit-logs/:id`; un id que no salió de la lista responde 404.
- La lectura usa la cabecera del TSV para ubicar cada columna, y marca `missingEvidence` en cada fila con la evidencia vacía.
- La pantalla muestra las decisiones como línea de tiempo, con las filas sin evidencia marcadas en rojo y un filtro para ver solo esas.

## Consecuencias

- Si pstack cambia el formato, se toca solo `backend/src/audit/audit-log.ts`.
- Leer los transcripts de Claude Code (pasos, subagentes) queda para la fase de lanzar pstack de verdad, porque su formato no es un contrato.
