#!/usr/bin/env bash
# Descarga solo la carpeta pstack del repositorio público cursor/plugins (licencia MIT)
# dentro de backend/.pstack, que está en .gitignore. Se corre desde la carpeta backend:
#   bash scripts/descargar-pstack.sh
set -euo pipefail

destino=".pstack"

if [ -d "$destino/.git" ]; then
  # Ya está descargado: trae la última versión.
  git -C "$destino" pull --ff-only
else
  # Clon mínimo: sin historial y sin bajar archivos fuera de pstack/.
  git clone --depth 1 --filter=blob:none --sparse https://github.com/cursor/plugins "$destino"
  git -C "$destino" sparse-checkout set pstack
fi

echo "Listo. Pon esto en backend/.env:"
echo "PSTACK_SKILLS_DIR=$destino/pstack/skills"
