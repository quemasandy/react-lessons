// Tipo Product de GraphQL. Con code-first, esta clase genera el tipo en schema.gql.

// Decoradores para definir tipos, campos e ids.
import { Field, ID, Int, ObjectType } from '@nestjs/graphql';

// @ObjectType convierte la clase en un tipo de salida de GraphQL.
@ObjectType({ description: 'Producto del catálogo.' })
// Clase con los campos que el cliente puede pedir.
export class Product {
  // ID es el tipo de GraphQL para identificadores; Apollo Client lo usa para la caché.
  @Field(() => ID)
  id: string;

  // Nombre visible.
  @Field()
  name: string;

  // Descripción corta.
  @Field()
  description: string;

  // Categoría del producto.
  @Field()
  category: string;

  // Precio en centavos; Int evita que GraphQL lo trate como decimal.
  @Field(() => Int, { description: 'Precio en centavos de dólar.' })
  priceCents: number;

  // Unidades disponibles en este momento.
  @Field(() => Int)
  stock: number;

  // Imagen opcional; nullable hace que el campo pueda llegar como null.
  @Field(() => String, { nullable: true })
  imageUrl: string | null;

  // Fecha de alta; GraphQL la expone como el escalar DateTime.
  @Field()
  createdAt: Date;
}
