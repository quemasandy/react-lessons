// Copia a dist los archivos que la librería publica además del JavaScript y los tipos.

// Utilidades de sistema de archivos.
import { cpSync, mkdirSync } from 'node:fs'

// Carpeta para los tokens en JSON.
mkdirSync('dist/tokens', { recursive: true })
// Tokens del tema claro, para herramientas y documentación de terceros.
cpSync('src/styles/generated/tokens-light.json', 'dist/tokens/light.json')
// Tokens del tema oscuro.
cpSync('src/styles/generated/tokens-dark.json', 'dist/tokens/dark.json')
// Mapeo de Tailwind para apps que ya usan Tailwind v4 y prefieren compilar ellas mismas.
cpSync('src/styles/theme.css', 'dist/theme.css')
// Confirma en la terminal.
console.log('Archivos extra copiados a dist/')
