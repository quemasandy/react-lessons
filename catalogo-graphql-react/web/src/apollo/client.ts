// Cliente de Apollo: sabe a qué URL enviar las operaciones y guarda los resultados en una caché normalizada.

// Piezas principales de Apollo Client 4.
import { ApolloClient, HttpLink, InMemoryCache } from '@apollo/client';
// Política de paginación por cursores (edges + pageInfo) que trae Apollo.
import { relayStylePagination } from '@apollo/client/utilities';

// URL de la API; se puede cambiar con VITE_GRAPHQL_URL en web/.env.
export const GRAPHQL_URL = import.meta.env.VITE_GRAPHQL_URL ?? 'http://localhost:4000/graphql';

// Crea la caché. La exportamos como función para que las pruebas usen la misma configuración.
export function createCache(): InMemoryCache {
  // InMemoryCache guarda cada objeto una sola vez con la clave "__typename:id" (por ejemplo Product:abc).
  return new InMemoryCache({
    // Reglas por tipo.
    typePolicies: {
      // Reglas para los campos de Query.
      Query: {
        // Campos de la raíz.
        fields: {
          // products se pagina con cursores; keyArgs dice que cada filtro es una lista distinta,
          // y `after` no cuenta: las páginas del mismo filtro se juntan en una sola lista.
          products: relayStylePagination(['filter']),
        }, // Cierra el bloque.
      }, // Cierra el bloque.
    }, // Cierra el bloque.
  }); // Cierra el bloque.
} // Cierra el bloque.

// Cliente único de la aplicación.
export const client = new ApolloClient({
  // Enlace HTTP hacia la API.
  link: new HttpLink({ uri: GRAPHQL_URL }),
  // Caché normalizada.
  cache: createCache(),
}); // Cierra el bloque.
