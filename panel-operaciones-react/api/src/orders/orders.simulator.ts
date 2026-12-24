// Ciclo de vida, registro en consola y decorador de proveedor.
import { Injectable, Logger, type OnModuleDestroy, type OnModuleInit } from '@nestjs/common';
// Estados y estados finales.
import { FINAL_STATUSES, ORDER_STATUSES } from './order.js';
// Repositorio para leer pedidos; importación de valor porque se inyecta.
import { OrdersRepository } from './orders.repository.js';
// Servicio para crear y cambiar pedidos; importación de valor porque se inyecta.
import { OrdersService } from './orders.service.js';

// Clientes inventados para los pedidos que llegan solos.
const FAKE_CUSTOMERS = ['Kiosco Ficticio', 'Bodega de Prueba', 'Mercado Demo'] as const;

// Simula la operación de un día: cada pocos segundos entra un pedido o avanza uno abierto.
// Sirve para ver la tabla actualizarse sola; con SIMULATION_INTERVAL_MS=0 queda apagado.
@Injectable()
export class OrdersSimulator implements OnModuleInit, OnModuleDestroy {
  // Registro con el nombre de la clase.
  private readonly logger = new Logger(OrdersSimulator.name);
  // Temporizador activo, si lo hay.
  private timer?: NodeJS.Timeout;

  // Nest inyecta el servicio y el repositorio.
  constructor(
    // Reglas de negocio: crear y cambiar estado publican eventos.
    private readonly orders: OrdersService,
    // Lectura directa para elegir un pedido al azar.
    private readonly repository: OrdersRepository,
  // Cierre del constructor.
  ) {}

  // Arranca el temporizador al iniciar el módulo.
  onModuleInit(): void {
    // Intervalo en milisegundos; 5 s por defecto.
    const intervalMs = Number(process.env.SIMULATION_INTERVAL_MS ?? 5000);
    // Con 0 o un valor inválido no se simula nada.
    if (!(intervalMs > 0)) return;
    // Programa un paso de la simulación en cada intervalo; si un paso falla, solo se registra.
    this.timer = setInterval(() => {
      // `catch` evita una promesa rechazada sin manejar.
      this.tick().catch((error: unknown) => this.logger.warn(`Paso de simulación fallido: ${String(error)}`));
    // Cierre del intervalo.
    }, intervalMs);
    // Deja constancia en la consola de la API.
    this.logger.log(`Simulador activo: un evento cada ${intervalMs} ms`);
  // Cierre de onModuleInit.
  }

  // Detiene el temporizador al apagar.
  onModuleDestroy(): void {
    // Limpia el intervalo.
    clearInterval(this.timer);
  // Cierre de onModuleDestroy.
  }

  // Un paso de la simulación.
  private async tick(): Promise<void> {
    // Pedidos que todavía pueden avanzar.
    const open = this.repository.findAll().filter((order) => !FINAL_STATUSES.includes(order.status));
    // Un 40 % de las veces, o si no hay abiertos, entra un pedido nuevo.
    if (open.length === 0 || Math.random() < 0.4) {
      // Cliente al azar.
      const customer = FAKE_CUSTOMERS[Math.floor(Math.random() * FAKE_CUSTOMERS.length)];
      // Total al azar entre 10 y 100 dólares.
      const total = Math.round((10 + Math.random() * 90) * 100) / 100;
      // Crea el pedido; el servicio publica el evento.
      await this.orders.create({ customer, total });
      // Termina este paso.
      return;
    // Cierre del if.
    }
    // Elige un pedido abierto al azar.
    const order = open[Math.floor(Math.random() * open.length)];
    // Siguiente estado en la lista: pendiente → preparando → enviado → entregado.
    const next = ORDER_STATUSES[ORDER_STATUSES.indexOf(order.status) + 1];
    // Lo avanza; el servicio publica el evento.
    await this.orders.updateStatus(order.id, next);
  // Cierre de tick.
  }
// Cierre de OrdersSimulator.
}
