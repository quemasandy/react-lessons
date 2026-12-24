// Utilidades de paginación por cursor al estilo Relay (edges, node, pageInfo).

// Decoradores para declarar tipos de GraphQL desde clases (enfoque code-first).
import { Field, ObjectType } from '@nestjs/graphql';

// Información de la página que acompaña a cada lista paginada.
@ObjectType({ description: 'Estado de la paginación de una lista.' })
// Clase que GraphQL convierte en el tipo PageInfo.
export class PageInfo {
  // Indica si hay más elementos después de esta página.
  @Field({ description: 'true si quedan elementos por cargar.' })
  hasNextPage: boolean;

  // Cursor del último elemento; se pasa como `after` para pedir la siguiente página.
  @Field(() => String, { nullable: true, description: 'Cursor del último elemento de la página.' })
  endCursor: string | null;
}

// Convierte un id en un cursor opaco (base64) para que el cliente no dependa de su formato.
export function encodeCursor(id: string): string {
  // Codifica el texto en base64 seguro para URLs.
  return Buffer.from(id, 'utf8').toString('base64url');
}

// Recupera el id desde un cursor.
export function decodeCursor(cursor: string): string {
  // Decodifica el base64 a texto.
  return Buffer.from(cursor, 'base64url').toString('utf8');
}
