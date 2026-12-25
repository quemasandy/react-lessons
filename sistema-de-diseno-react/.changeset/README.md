# Changesets

Cada pull request que cambie lo que ve quien usa la librería (props, tokens, estilos, comportamiento) añade un archivo aquí con `npm run changeset`.

Ese archivo dice **qué paquete cambia, de qué tipo es el cambio y cómo explicarlo en el changelog**. Cuando se publica, `npm run version-packages` junta todos los archivos, sube la versión según semver, escribe `CHANGELOG.md` y borra los archivos consumidos.

Guía completa en `docs/lecciones/14-versionado-y-changesets.md`.
