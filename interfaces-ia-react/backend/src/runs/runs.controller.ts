import {
  Body,
  Controller,
  Delete,
  HttpCode,
  type MessageEvent,
  Param,
  Post,
  Sse,
} from '@nestjs/common';
import { type Observable, map } from 'rxjs';
import { z } from 'zod';
import { RunsService } from './runs.service.js';

// Lo que acepta POST /api/runs. StandardSchemaValidationPipe lo valida con zod
// y responde 400 con el detalle si algo no cumple.
const startRunSchema = z.object({
  // Nombre de la skill del catálogo.
  skill: z.string().trim().min(1).max(100),
  // El encargo en palabras del usuario. El tope evita mandar textos enormes al modelo.
  input: z
    .string()
    .trim()
    .min(1, 'Escribe qué quieres pedirle a la skill')
    .max(8000),
});
type StartRunBody = z.infer<typeof startRunSchema>;

@Controller('runs')
export class RunsController {
  constructor(private readonly runs: RunsService) {}

  // Paso 1: el navegador pide una corrida y recibe su id.
  @Post()
  start(@Body({ schema: startRunSchema }) body: StartRunBody) {
    return this.runs.start(body.skill, body.input);
  }

  // Paso 2: el navegador abre este stream con EventSource y recibe los eventos.
  @Sse(':id/stream')
  stream(@Param('id') id: string): Observable<MessageEvent> {
    // type pasa a ser el nombre del evento SSE ("event: token") y data su contenido.
    return this.runs
      .stream(id)
      .pipe(map((event) => ({ type: event.type, data: event.data })));
  }

  // Detener una corrida en curso.
  @Delete(':id')
  @HttpCode(204)
  cancel(@Param('id') id: string): void {
    this.runs.cancel(id);
  }
}
