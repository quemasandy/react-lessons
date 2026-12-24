// DataLoader: agrupa en una sola consulta todas las búsquedas de productos que pide una misma petición GraphQL.
// Sin esto, un pedido con 10 líneas haría 10 consultas "SELECT ... WHERE id = ?" (el problema N+1).

// DataLoader junta las llamadas a load() del mismo "tick" y las resuelve en lote.
import DataLoader from 'dataloader';
// Tipo de la fila Product que devuelve Prisma.
import type { Product } from '../generated/prisma/client';
// Solo necesitamos la parte de Prisma que lee productos (facilita las pruebas con un doble).
import type { PrismaService } from '../prisma/prisma.service';

// Interfaz mínima que necesita el loader: un findMany de productos.
export type ProductReader = { product: { findMany: PrismaService['product']['findMany'] } };

// Conjunto de loaders de una petición.
export type Loaders = {
  // Busca productos por id en lote.
  productById: DataLoader<string, Product | null>;
}; // Cierra el bloque.

// Crea loaders nuevos. Se llama una vez POR PETICIÓN para que la caché no mezcle datos de distintos usuarios.
export function createLoaders(prisma: ProductReader): Loaders {
  // Devolvemos el objeto con cada loader.
  return {
    // DataLoader recibe una función que, dada una lista de ids, devuelve los resultados en el MISMO orden.
    productById: new DataLoader<string, Product | null>(async (ids) => {
      // Una sola consulta: SELECT ... WHERE id IN (...).
      const rows = await prisma.product.findMany({ where: { id: { in: [...ids] } } });
      // Indexamos por id para ordenar el resultado.
      const byId = new Map(rows.map((row) => [row.id, row]));
      // Respetamos el orden de los ids pedidos; null si alguno no existe.
      return ids.map((id) => byId.get(id) ?? null);
    }), // Cierra el bloque.
  }; // Cierra el bloque.
} // Cierra el bloque.
