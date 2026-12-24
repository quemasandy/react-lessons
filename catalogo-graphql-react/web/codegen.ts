// Configuración de GraphQL Code Generator: lee el esquema de la API y genera tipos TypeScript para cada consulta.

// Tipo de la configuración.
import type { CodegenConfig } from '@graphql-codegen/cli';

// Configuración.
const config: CodegenConfig = {
  // Esquema SDL que escribe la API (npm run schema:print en api/).
  schema: '../api/schema.gql',
  // Archivos donde buscamos operaciones escritas con graphql(`...`).
  documents: ['src/**/*.{ts,tsx}', '!src/gql/**/*'],
  // No falla si todavía no hay operaciones.
  ignoreNoDocuments: true,
  // Qué generar.
  generates: {
    // Carpeta de salida.
    './src/gql/': {
      // El preset "client" genera la función graphql() con tipos por operación.
      preset: 'client',
      // Opciones del preset.
      presetConfig: {
        // Sin enmascarado de fragmentos para mantener el ejemplo simple.
        fragmentMasking: false,
      }, // Cierra el bloque.
      // Opciones de los tipos.
      config: {
        // import type en el código generado (lo exige verbatimModuleSyntax).
        useTypeImports: true,
        // El escalar DateTime llega como texto ISO.
        scalars: { DateTime: 'string' },
        // Enums como uniones de texto ('PENDING' | ...), compatibles con erasableSyntaxOnly.
        enumsAsTypes: true,
      }, // Cierra el bloque.
    }, // Cierra el bloque.
  }, // Cierra el bloque.
}; // Cierra el bloque.

// Exportamos la configuración.
export default config;
