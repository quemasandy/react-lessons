// Resolver de productos: conecta las consultas de GraphQL con el servicio.

// Decoradores de resolvers, argumentos y campos calculados.
import { Args, ID, Int, Parent, Query, ResolveField, Resolver } from '@nestjs/graphql';
// Pipe que valida los ids.
import { UuidPipe } from '../common/uuid.pipe';
// Tipos de GraphQL.
import { Product } from './product.model';
import { ProductConnection } from './product-connection.model'; // Importa ProductConnection.
import { ProductFilter } from './product-filter.input'; // Importa ProductFilter.
// Servicio con la lógica.
import { ProductsService } from './products.service';

// Este resolver atiende el tipo Product.
@Resolver(() => Product)
export class ProductsResolver { // Declaración de la clase ProductsResolver.
  // Inyectamos el servicio.
  constructor(private readonly productsService: ProductsService) {}

  // query products(filter, first, after): página de productos.
  @Query(() => ProductConnection, { description: 'Catálogo paginado y filtrable.' })
  products( // Método products.
    // Filtros opcionales.
    @Args('filter', { type: () => ProductFilter, nullable: true }) filter: ProductFilter | undefined,
    // Tamaño de página, 12 por defecto.
    @Args('first', { type: () => Int, defaultValue: 12 }) first: number,
    // Cursor de la página anterior.
    @Args('after', { type: () => String, nullable: true }) after: string | null,
  ): Promise<ProductConnection> { // El método devuelve una promesa con la página.
    // Delegamos en el servicio.
    return this.productsService.findPage(filter, first, after);
  } // Cierra el bloque.

  // query product(id): un producto o null.
  @Query(() => Product, { nullable: true })
  product(@Args('id', { type: () => ID }, UuidPipe) id: string) { // Método product.
    // Delegamos en el servicio.
    return this.productsService.findById(id);
  } // Cierra el bloque.

  // query categories: lista para el filtro del catálogo.
  @Query(() => [String])
  categories(): Promise<string[]> { // Método categories.
    // Delegamos en el servicio.
    return this.productsService.categories();
  } // Cierra el bloque.

  // Campo calculado Product.inStock: no existe en la tabla, lo deriva el servidor.
  @ResolveField(() => Boolean, { description: 'true si quedan unidades.' })
  inStock(@Parent() product: Product): boolean { // Método inStock.
    // Hay stock si queda al menos una unidad.
    return product.stock > 0;
  } // Cierra el bloque.
} // Cierra el bloque.
