// Tipos de las variables de entorno que lee el frontend con import.meta.env.

// Variables propias de este proyecto.
interface ImportMetaEnv {
  // URL de la API GraphQL.
  readonly VITE_GRAPHQL_URL?: string;
} // Cierra el bloque.
