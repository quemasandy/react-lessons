// Decoradores de rutas HTTP de Nest.
import { Controller, Get, Param } from '@nestjs/common';
// Tipo del pedido para el tipo de retorno.
import type { Order } from './order.js';
// Servicio que se inyecta; importación de valor para que la inyección funcione.
import { OrdersService } from './orders.service.js';

// Controlador: solo traduce HTTP a llamadas del servicio. Todas sus rutas empiezan por /orders.
@Controller('orders')
export class OrdersController {
  // Nest inyecta el servicio.
  constructor(private readonly orders: OrdersService) {}

  // GET /api/orders: lista de pedidos.
  @Get()
  // Nest serializa a JSON lo que devuelva el método.
  findAll(): Promise<Order[]> {
    // Una sola llamada al servicio.
    return this.orders.findAll();
  // Cierre de findAll.
  }

  // GET /api/orders/:id: un pedido.
  @Get(':id')
  // `@Param('id')` lee el segmento de la URL.
  findOne(@Param('id') id: string): Promise<Order> {
    // Una sola llamada al servicio.
    return this.orders.findOne(id);
  // Cierre de findOne.
  }
// Cierre de OrdersController.
}
