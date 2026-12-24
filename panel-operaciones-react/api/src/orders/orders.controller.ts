// Decoradores de rutas HTTP de Nest.
import { Controller, Get, Param, Query } from '@nestjs/common';
// Tipos del pedido y de la página.
import type { Order, Page } from './order.js';
// Esquema y tipo de los parámetros de la lista.
import { listOrdersQuerySchema, type ListOrdersQuery } from './orders.schemas.js';
// Servicio que se inyecta; importación de valor para que la inyección funcione.
import { OrdersService } from './orders.service.js';

// Controlador: solo traduce HTTP a llamadas del servicio. Todas sus rutas empiezan por /orders.
@Controller('orders')
export class OrdersController {
  // Nest inyecta el servicio.
  constructor(private readonly orders: OrdersService) {}

  // GET /api/orders?status=&q=&sortBy=&sortDir=&page=&pageSize=: una página de pedidos.
  @Get()
  // `{ schema }` hace que la tubería de validación compruebe y convierta los parámetros; si fallan, responde 400.
  findPage(@Query({ schema: listOrdersQuerySchema }) query: ListOrdersQuery): Promise<Page<Order>> {
    // Una sola llamada al servicio.
    return this.orders.findPage(query);
  // Cierre de findPage.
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
