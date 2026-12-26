import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  type MessageEvent,
  Param,
  Post,
  Query,
  Sse,
  UseGuards,
} from '@nestjs/common';
import { ThrottlerGuard } from '@nestjs/throttler';
import { type Observable, map } from 'rxjs';
import { z } from 'zod';
import { RunHistoryService } from './run-history.service.js';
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

// Paginación del historial. Los valores de la URL llegan como texto: coerce los convierte.
const pageSchema = z.object({
  limit: z.coerce.number().int().min(1).max(100).default(20),
  offset: z.coerce.number().int().min(0).default(0),
});
type PageQuery = z.infer<typeof pageSchema>;

@Controller('runs')
export class RunsController {
  constructor(
    private readonly runs: RunsService,
    private readonly history: RunHistoryService,
  ) {}

  // Lanzar una corrida y recibir su id. ThrottlerGuard limita cuántas por minuto.
  @Post()
  @UseGuards(ThrottlerGuard)
  start(@Body({ schema: startRunSchema }) body: StartRunBody) {
    return this.runs.start(body.skill, body.input);
  }

  // El historial, de la más nueva a la más vieja.
  @Get()
  list(@Query({ schema: pageSchema }) query: PageQuery) {
    return this.history.list(query.limit, query.offset);
  }

  // Una corrida guardada, con su encargo y su respuesta completa.
  @Get(':id')
  get(@Param('id') id: string) {
    return this.history.get(id);
  }

  // El navegador abre este stream con EventSource y recibe los eventos en vivo.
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
