// Herramientas de Nest para montar la aplicación en pruebas.
import { Test } from '@nestjs/testing';
// Tipo de la aplicación Nest.
import type { INestApplication } from '@nestjs/common';
// Cliente de Socket.IO, el mismo que usa el navegador.
import { io, type Socket } from 'socket.io-client';
// Módulo raíz de la API.
import { AppModule } from '../src/app.module.js';

// Pruebas del canal en tiempo real.
describe('Eventos de pedidos por WebSocket (e2e)', () => {
  // Aplicación de la prueba.
  let app: INestApplication;
  // Cliente conectado.
  let client: Socket;
  // Dirección base del servidor de prueba.
  let baseUrl: string;

  // Arranca una API real en un puerto libre y conecta un cliente.
  beforeEach(async () => {
    // Sin latencia simulada.
    process.env.SIMULATED_LATENCY_MS = '0';
    // Repositorio en memoria.
    delete process.env.DATABASE_URL;
    // Sin simulador automático.
    process.env.SIMULATION_INTERVAL_MS = '0';
    // Compila el módulo raíz.
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    // Crea la aplicación.
    app = moduleRef.createNestApplication();
    // Mismo prefijo que en main.ts.
    app.setGlobalPrefix('api');
    // El puerto 0 pide al sistema uno libre.
    await app.listen(0);
    // Dirección real en la que quedó escuchando.
    baseUrl = await app.getUrl();
    // Conecta el cliente; `transports` evita el sondeo HTTP inicial.
    client = io(baseUrl, { transports: ['websocket'] });
    // Espera a que la conexión se abra.
    await new Promise<void>((resolve) => client.on('connect', () => resolve()));
  // Cierre de beforeEach.
  });

  // Desconecta y apaga.
  afterEach(async () => {
    // Cierra el cliente.
    client.disconnect();
    // Apaga la aplicación.
    await app.close();
  // Cierre de afterEach.
  });

  // Un cambio de estado por HTTP llega como evento a los clientes conectados.
  it('emite order.updated al cambiar un estado', async () => {
    // Promesa que se cumple cuando llega el evento.
    const received = new Promise<{ id: string; status: string }>((resolve) => client.on('order.updated', resolve));
    // Cambia el estado por la API HTTP con fetch nativo de Node.
    const response = await fetch(`${baseUrl}/api/orders/PED-1001/status`, {
      // Método de actualización parcial.
      method: 'PATCH',
      // Cuerpo JSON.
      headers: { 'Content-Type': 'application/json' },
      // Nuevo estado.
      body: JSON.stringify({ status: 'preparando' }),
    // Cierre de las opciones.
    });
    // La petición HTTP funcionó.
    expect(response.status).toBe(200);
    // El evento trae el pedido actualizado.
    expect(await received).toMatchObject({ id: 'PED-1001', status: 'preparando' });
  // Cierre de la prueba.
  });
// Cierre del grupo.
});
