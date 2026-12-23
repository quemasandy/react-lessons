// Rol: endpoint GET /api/events: el canal Server-Sent Events por el que el servidor avisa "refresca ahora".
// Capa: controller de Nest. @Sse convierte un Observable en una respuesta text/event-stream que no termina.
import { Controller, Sse, UseGuards } from '@nestjs/common';
import type { MessageEvent } from '@nestjs/common';
import type { Observable } from 'rxjs';
import { AccessTokenGuard } from '../auth/access-token.guard.js';
import { CurrentUser } from '../auth/current-user.decorator.js';
import type { AuthenticatedUser } from '../auth/auth.types.js';
import { ServerEventsService } from './server-events.service.js';

@Controller('events')
@UseGuards(AccessTokenGuard)
export class EventsController {
  constructor(private readonly events: ServerEventsService) {}

  // EventSource no permite poner headers: se autentica con la cookie access_token (rama 06), que el navegador
  // manda sola. El guard corre UNA vez, al abrir la conexión; por eso el canal se cierra cuando vence el token.
  @Sse()
  stream(@CurrentUser() user: AuthenticatedUser): Observable<MessageEvent> {
    return this.events.connect(user.id, (user.claims.exp ?? 0) * 1000);
  }
}
