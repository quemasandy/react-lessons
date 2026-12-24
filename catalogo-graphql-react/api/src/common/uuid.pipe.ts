// Pipe que comprueba que un argumento sea un UUID antes de llegar a la base de datos.

// PipeTransform es la interfaz de los pipes de NestJS.
import { Injectable, PipeTransform } from '@nestjs/common';
// Función de class-validator que reconoce un UUID.
import { isUUID } from 'class-validator';
// Error de entrada inválida.
import { BadUserInputError } from './errors';

// El pipe se puede inyectar y reutilizar.
@Injectable()
// Implementa transform, que recibe el valor del argumento.
export class UuidPipe implements PipeTransform<string, string> {
  // Valida y devuelve el mismo valor.
  transform(value: string): string {
    // Si no es un UUID, PostgreSQL fallaría con un error poco claro: mejor avisar nosotros.
    if (!isUUID(value)) {
      // Error con el campo id marcado.
      throw new BadUserInputError('El id no tiene un formato válido.', [{ field: 'id', messages: ['Debe ser un UUID.'] }]);
    } // Cierra el bloque.
    // Si es válido, sigue hacia el resolver.
    return value;
  } // Cierra el bloque.
} // Cierra el bloque.
