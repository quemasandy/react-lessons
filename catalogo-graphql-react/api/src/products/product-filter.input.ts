// Filtros que acepta la consulta products.

// InputType declara un tipo de entrada de GraphQL.
import { Field, InputType } from '@nestjs/graphql';
// Decoradores de validación.
import { IsBoolean, IsOptional, IsString, MaxLength } from 'class-validator';

// Tipo de entrada ProductFilter.
@InputType({ description: 'Filtros del catálogo; todos son opcionales.' })
// Clase con los filtros.
export class ProductFilter {
  // Texto a buscar en el nombre o la descripción.
  @Field({ nullable: true, description: 'Busca en el nombre y la descripción, sin distinguir mayúsculas.' })
  // Puede faltar.
  @IsOptional()
  // Si llega, debe ser texto.
  @IsString()
  // Limitamos el largo para evitar búsquedas abusivas.
  @MaxLength(80, { message: 'La búsqueda admite hasta 80 caracteres.' })
  search?: string; // Tipo TypeScript del campo.

  // Categoría exacta.
  @Field({ nullable: true })
  // Puede faltar.
  @IsOptional()
  // Debe ser texto.
  @IsString()
  category?: string; // Tipo TypeScript del campo.

  // Si es true, solo productos con stock.
  @Field({ nullable: true, description: 'Si es true, oculta los productos agotados.' })
  // Puede faltar.
  @IsOptional()
  // Debe ser booleano.
  @IsBoolean()
  inStockOnly?: boolean; // Tipo TypeScript del campo.
} // Cierra el bloque.
