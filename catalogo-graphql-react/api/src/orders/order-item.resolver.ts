// Resolver de OrderItem: resuelve el producto de cada línea con DataLoader.

// Decoradores de resolvers de campos.
import { Context, Int, Parent, ResolveField, Resolver } from '@nestjs/graphql';
// Contexto con los loaders de la petición.
import type { GraphQLContext } from '../loaders/graphql-context';
// Tipos de GraphQL.
import { Product } from '../products/product.model';
import { OrderItem } from './order.model'; // Importa OrderItem.

// Atiende el tipo OrderItem.
@Resolver(() => OrderItem)
export class OrderItemResolver { // Declaración de la clase OrderItemResolver.
  // OrderItem.product: GraphQL llama a este método UNA VEZ POR LÍNEA, pero DataLoader las junta en una sola consulta.
  @ResolveField(() => Product)
  async product(@Parent() item: OrderItem, @Context() context: GraphQLContext) { // Método product.
    // load() no consulta todavía: espera a que todas las líneas pidan su producto y luego hace un único SELECT ... IN (...).
    const product = await context.loaders.productById.load(item.productId);
    // La clave foránea garantiza que existe; si no, es un error interno.
    if (!product) throw new Error(`Producto ${item.productId} no encontrado para la línea ${item.id}`);
    // Devolvemos la fila de Prisma, que encaja con el tipo Product.
    return product;
  } // Cierra el bloque.

  // OrderItem.subtotalCents: precio unitario por cantidad.
  @ResolveField(() => Int)
  subtotalCents(@Parent() item: OrderItem): number { // Método subtotalCents.
    // Cálculo simple en el servidor para que el cliente no repita la lógica.
    return item.unitPriceCents * item.quantity;
  } // Cierra el bloque.
} // Cierra el bloque.
