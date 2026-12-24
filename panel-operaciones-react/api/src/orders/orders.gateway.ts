// Ciclo de vida del módulo para suscribirse y desuscribirse.
import type { OnModuleDestroy, OnModuleInit } from '@nestjs/common';
// Decoradores de gateways de WebSocket.
import { WebSocketGateway, WebSocketServer } from '@nestjs/websockets';
// Tipo de suscripción de RxJS.
import type { Subscription } from 'rxjs';
// Tipo del servidor de Socket.IO.
import type { Server } from 'socket.io';
// Bus de eventos; importación de valor porque se inyecta.
import { OrdersEvents } from './orders.events.js';

// Gateway: el «controlador» de WebSocket. Sin puerto propio, comparte el del servidor HTTP (3000).
// Socket.IO atiende en la ruta /socket.io; el proxy de Vite la reenvía hasta aquí.
@WebSocketGateway()
export class OrdersGateway implements OnModuleInit, OnModuleDestroy {
  // Nest coloca aquí el servidor de Socket.IO cuando arranca.
  @WebSocketServer()
  // Servidor para emitir a todos los clientes conectados.
  server: Server;

  // Suscripción al bus, guardada para cancelarla al apagar.
  private subscription?: Subscription;

  // Nest inyecta el bus de eventos.
  constructor(private readonly events: OrdersEvents) {}

  // Al iniciar el módulo, reenvía cada evento de dominio a todos los navegadores conectados.
  onModuleInit(): void {
    // Escucha el bus.
    this.subscription = this.events.events$.subscribe((event) => {
      // `emit` manda el evento con su nombre y el pedido a todos los sockets; `?.` por si el servidor aún no existe.
      this.server?.emit(event.type, event.order);
    // Cierre de la suscripción.
    });
  // Cierre de onModuleInit.
  }

  // Al apagar, deja de escuchar.
  onModuleDestroy(): void {
    // Cancela la suscripción.
    this.subscription?.unsubscribe();
  // Cierre de onModuleDestroy.
  }
// Cierre de OrdersGateway.
}
