// Decorador de proveedor.
import { Injectable } from '@nestjs/common';
// Subject de RxJS: un canal donde unos publican y otros se suscriben.
import { Subject } from 'rxjs';
// Tipo del pedido.
import type { Order } from './order.js';

// Evento de dominio: algo que pasó con un pedido.
export type OrderEvent =
  // Se creó un pedido nuevo.
  | { type: 'order.created'; order: Order }
  // Cambió un pedido existente.
  | { type: 'order.updated'; order: Order };

// Bus de eventos de pedidos: el servicio publica y el gateway de WebSocket escucha.
// Así el servicio no sabe nada de WebSockets, igual que no sabe nada de HTTP.
@Injectable()
export class OrdersEvents {
  // Canal interno; privado para que nadie publique desde fuera sin pasar por `publish`.
  private readonly subject = new Subject<OrderEvent>();
  // Vista de solo lectura del canal para suscribirse.
  readonly events$ = this.subject.asObservable();

  // Publica un evento a todos los suscriptores.
  publish(event: OrderEvent): void {
    // Envía el evento por el canal.
    this.subject.next(event);
  // Cierre de publish.
  }
// Cierre de OrdersEvents.
}
