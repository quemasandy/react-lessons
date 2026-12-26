# Bitácora de ejemplo

`decisions.tsv` imita la bitácora que escribe la skill `show-me-your-work` de pstack: una fila por decisión con las columnas `ts`, `phase`, `decision`, `why`, `evidence` y `result`. Los datos son inventados. La tercera fila no tiene evidencia a propósito, para ver cómo la marca el panel.

Para ver las bitácoras de tus proyectos, pon sus carpetas en `PSTACK_AUDIT_DIRS` dentro de `backend/.env`, separadas por comas. El panel busca `decisions.tsv` y `.audit/*.tsv` en cada una.
