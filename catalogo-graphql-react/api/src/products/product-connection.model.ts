// Tipos de la lista paginada de productos (patrón "connection" de Relay).

// Decoradores de tipos de salida.
import { Field, Int, ObjectType } from '@nestjs/graphql';
// Información de página compartida.
import { PageInfo } from '../common/pagination';
// Tipo Product.
import { Product } from './product.model';

// Cada elemento de la lista con su cursor.
@ObjectType()
// Clase ProductEdge.
export class ProductEdge {
  // Cursor de este elemento.
  @Field()
  cursor: string; // Tipo TypeScript del campo.

  // El producto en sí.
  @Field(() => Product)
  node: Product; // Tipo TypeScript del campo.
} // Cierra el bloque.

// La página completa.
@ObjectType({ description: 'Página de productos con cursores.' })
// Clase ProductConnection.
export class ProductConnection {
  // Elementos de esta página.
  @Field(() => [ProductEdge])
  edges: ProductEdge[]; // Tipo TypeScript del campo.

  // Datos para pedir la página siguiente.
  @Field(() => PageInfo)
  pageInfo: PageInfo; // Tipo TypeScript del campo.

  // Total de productos que cumplen el filtro (útil para mostrar "14 productos").
  @Field(() => Int)
  totalCount: number; // Tipo TypeScript del campo.
} // Cierra el bloque.
