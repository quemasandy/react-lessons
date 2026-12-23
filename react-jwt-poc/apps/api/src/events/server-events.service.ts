// Rol: "central" de Server-Sent Events. Lleva la cuenta de las conexiones abiertas por usuario y les empuja
// el evento "refresh" ("refresca ahora") cuando algo cambia en el servidor.
// Capa: service (provider) de Nest, sin dependencias. Lo usan AdminService, AuthService, la denylist y el corte global.
import { Injectable } from '@nestjs/common';
import type { MessageEvent } from '@nestjs/common';
import { Observable, type Subscriber } from 'rxjs';
import { randomUUID } from 'node:crypto';

export type RefreshReason =
  | 'ROLE_CHANGED' // 01: el rol cambió en la DB → el refresh trae el rol nuevo
  | 'TOKEN_VERSION' // 03: sesiones invalidadas → el refresh fallará → login
  | 'SESSION_REVOKED' // 02: una sesión revocada → solo la pestaña de esa sesión no podrá refrescar
  | 'ACCESS_TOKEN_REVOKED' // 05: un jti revocado → quien lo tenía obtiene otro
  | 'GLOBAL_CUTOFF' // 04: corte global → todos refrescan (o vuelven al login si fue duro)
  | 'ADMIN_BROADCAST'; // botón del laboratorio

interface Connection {
  id: string;
  userId: number;
  subscriber: Subscriber<MessageEvent>;
}

// Un comentario cada 25 s mantiene viva la conexión: muchos proxies cortan las que no transmiten nada.
const HEARTBEAT_MS = 25_000;
// Si el canal se corta, el navegador reintenta solo tras este tiempo (campo `retry` del protocolo SSE).
const RETRY_MS = 1_000;
// En un aviso a TODOS, cada cliente espera un tiempo al azar de hasta esto antes de refrescar.
const BROADCAST_JITTER_MS = 3_000;

@Injectable()
export class ServerEventsService {
  // En memoria de ESTE proceso. Con varias instancias, el aviso debe pasar por un bus (Redis pub/sub, SNS…):
  // la conexión del usuario puede estar abierta en otra instancia.
  private readonly connections = new Set<Connection>();

  // El canal vive, como mucho, lo mismo que el access token que lo abrió (`closesAt` = su exp).
  connect(userId: number, closesAt: number): Observable<MessageEvent> {
    return new Observable<MessageEvent>((subscriber) => {
      const connection: Connection = { id: randomUUID(), userId, subscriber };
      this.connections.add(connection);
      subscriber.next({
        type: 'hello',
        data: { connectionId: connection.id, userId, closesAt: new Date(closesAt).toISOString() },
        retry: RETRY_MS,
      });

      const heartbeat = setInterval(() => subscriber.next({ type: 'ping', data: { at: new Date().toISOString() } }), HEARTBEAT_MS);
      // Cerrar el canal cuando vence el token: si no, una conexión autorizada por un token vencido (o revocado)
      // seguiría recibiendo eventos indefinidamente. El navegador reconecta solo y vuelve a pasar por el guard.
      const expiry = setTimeout(() => subscriber.complete(), Math.max(0, closesAt - Date.now()));

      // Se ejecuta cuando el cliente se desconecta (Nest se desuscribe) o cuando completamos nosotros.
      return () => {
        clearInterval(heartbeat);
        clearTimeout(expiry);
        this.connections.delete(connection);
      };
    });
  }

  notifyUser(userId: number, reason: RefreshReason) {
    let delivered = 0;
    for (const c of this.connections) {
      if (c.userId !== userId) continue;
      c.subscriber.next(refreshEvent(reason, 0));
      delivered++;
    }
    return delivered;
  }

  // Avisar a todos a la vez provocaría que todos refresquen en el mismo milisegundo. El jitter reparte la carga.
  broadcast(reason: RefreshReason) {
    for (const c of this.connections) c.subscriber.next(refreshEvent(reason, BROADCAST_JITTER_MS));
    return this.connections.size;
  }

  stats() {
    const byUser = new Map<number, number>();
    for (const c of this.connections) byUser.set(c.userId, (byUser.get(c.userId) ?? 0) + 1);
    return { total: this.connections.size, byUser: Object.fromEntries(byUser) };
  }
}

// El evento no dice "tu nuevo rol es X" ni "estás fuera": solo "refresca". El refresh decide el resultado
// (claims nuevos o 401). Así el canal no transporta datos sensibles y no hay dos fuentes de verdad.
function refreshEvent(reason: RefreshReason, maxDelayMs: number): MessageEvent {
  return { type: 'refresh', data: { reason, maxDelayMs, at: new Date().toISOString() } };
}
