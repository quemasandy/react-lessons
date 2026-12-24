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
  cursor: string;

  // El producto en sí.
  @Field(() => Product)
  node: Product;
}

// La página completa.
@ObjectType({ description: 'Página de productos con cursores.' })
// Clase ProductConnection.
export class ProductConnection {
  // Elementos de esta página.
  @Field(() => [ProductEdge])
  edges: ProductEdge[];

  // Datos para pedir la página siguiente.
  @Field(() => PageInfo)
  pageInfo: PageInfo;

  // Total de productos que cumplen el filtro (útil para mostrar "14 productos").
  @Field(() => Int)
  totalCount: number;
}
