// Lógica de acceso a productos: aquí vive Prisma, el resolver solo delega.

// Injectable para que NestJS lo pueda inyectar.
import { Injectable } from '@nestjs/common';
// Tipos que genera Prisma para los filtros de Product.
import type { Prisma } from '../generated/prisma/client';
// Utilidades de cursores.
import { decodeCursor, encodeCursor } from '../common/pagination';
// Error de entrada inválida.
import { BadUserInputError } from '../common/errors';
// Acceso a la base.
import { PrismaService } from '../prisma/prisma.service';
// Tipos de salida y entrada.
import type { ProductConnection } from './product-connection.model';
import type { ProductFilter } from './product-filter.input'; // Importa ProductFilter.

// Máximo de productos por página.
export const MAX_PAGE_SIZE = 50;

// Servicio de productos.
@Injectable()
export class ProductsService { // Declaración de la clase ProductsService.
  // NestJS inyecta PrismaService por el tipo del parámetro.
  constructor(private readonly prisma: PrismaService) {}

  // Traduce los filtros de GraphQL a un "where" de Prisma.
  private buildWhere(filter: ProductFilter = {}): Prisma.ProductWhereInput {
    // Construimos el objeto con solo los filtros presentes.
    return {
      // Búsqueda en nombre o descripción sin distinguir mayúsculas (ILIKE en PostgreSQL).
      ...(filter.search
        ? { OR: [{ name: { contains: filter.search, mode: 'insensitive' } }, { description: { contains: filter.search, mode: 'insensitive' } }] } // Texto visible.
        : {}), // Texto visible.
      // Categoría exacta.
      ...(filter.category ? { category: filter.category } : {}),
      // Solo con stock mayor que cero.
      ...(filter.inStockOnly ? { stock: { gt: 0 } } : {}),
    }; // Cierra el bloque.
  } // Cierra el bloque.

  // Devuelve una página de productos ordenada por nombre.
  async findPage(filter: ProductFilter | undefined, first: number, after?: string | null): Promise<ProductConnection> {
    // Validamos el tamaño de página antes de consultar.
    if (first < 1 || first > MAX_PAGE_SIZE) {
      // Error claro con el campo afectado.
      throw new BadUserInputError('Tamaño de página inválido.', [{ field: 'first', messages: [`Debe estar entre 1 y ${MAX_PAGE_SIZE}.`] }]);
    } // Cierra el bloque.
    // Filtro de Prisma.
    const where = this.buildWhere(filter);
    // Lanzamos en paralelo la página y el conteo total.
    const [rows, totalCount] = await Promise.all([
      // Página de productos.
      this.prisma.product.findMany({
        // Mismo filtro para la página y el conteo.
        where,
        // Orden estable: por nombre y, si empatan, por id.
        orderBy: [{ name: 'asc' }, { id: 'asc' }],
        // Pedimos uno de más para saber si hay otra página sin hacer otra consulta.
        take: first + 1,
        // Si hay cursor, empezamos en ese producto y lo saltamos.
        ...(after ? { cursor: { id: decodeCursor(after) }, skip: 1 } : {}),
      }), // Cierra el bloque.
      // Total de productos con el filtro.
      this.prisma.product.count({ where }),
    ]); // Cierra el bloque.
    // Si llegó el elemento extra, hay una página más.
    const hasNextPage = rows.length > first;
    // Quitamos el elemento extra.
    const page = hasNextPage ? rows.slice(0, first) : rows;
    // Armamos los edges con su cursor.
    const edges = page.map((node) => ({ cursor: encodeCursor(node.id), node }));
    // Devolvemos la connection completa.
    return {
      // Elementos.
      edges,
      // Información de página.
      pageInfo: { hasNextPage, endCursor: edges.at(-1)?.cursor ?? null },
      // Total.
      totalCount,
    }; // Cierra el bloque.
  } // Cierra el bloque.

  // Busca un producto por id; devuelve null si no existe.
  findById(id: string) {
    // findUnique usa la clave primaria.
    return this.prisma.product.findUnique({ where: { id } });
  } // Cierra el bloque.

  // Lista de categorías distintas, ordenadas.
  async categories(): Promise<string[]> {
    // distinct pide a PostgreSQL una fila por categoría.
    const rows = await this.prisma.product.findMany({ distinct: ['category'], select: { category: true }, orderBy: { category: 'asc' } });
    // Nos quedamos solo con el texto.
    return rows.map((row) => row.category);
  } // Cierra el bloque.
} // Cierra el bloque.
