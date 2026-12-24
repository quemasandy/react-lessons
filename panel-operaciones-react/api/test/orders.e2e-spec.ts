// Herramientas de Nest para montar la aplicación en pruebas.
import { Test } from '@nestjs/testing';
// Tipo de la aplicación Nest.
import type { INestApplication } from '@nestjs/common';
// supertest hace peticiones HTTP a la aplicación sin abrir un puerto real.
import request from 'supertest';
// Tipo del servidor que espera supertest.
import type { App } from 'supertest/types.js';
// Módulo raíz de la API.
import { AppModule } from '../src/app.module.js';

// Grupo de pruebas de las rutas de pedidos.
describe('Pedidos (e2e)', () => {
  // Aplicación que se crea antes de cada prueba.
  let app: INestApplication<App>;

  // Antes de cada prueba, monta una aplicación nueva.
  beforeEach(async () => {
    // Sin latencia simulada para que las pruebas sean rápidas.
    process.env.SIMULATED_LATENCY_MS = '0';
    // Compila el módulo raíz igual que en producción.
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    // Crea la aplicación HTTP.
    app = moduleRef.createNestApplication();
    // Mismo prefijo que en main.ts.
    app.setGlobalPrefix('api');
    // Inicializa módulos y rutas.
    await app.init();
  // Cierre de beforeEach.
  });

  // Después de cada prueba, cierra la aplicación.
  afterEach(async () => {
    // Libera recursos.
    await app.close();
  // Cierre de afterEach.
  });

  // La lista responde 200 con pedidos ordenados del más reciente al más antiguo.
  it('GET /api/orders devuelve la lista de pedidos', async () => {
    // Hace la petición y espera un 200.
    const response = await request(app.getHttpServer()).get('/api/orders').expect(200);
    // Hay 40 pedidos de ejemplo.
    expect(response.body).toHaveLength(40);
    // El primero es el más reciente.
    expect(response.body[0].id).toBe('PED-1001');
  // Cierre de la prueba.
  });

  // Un id que no existe responde 404.
  it('GET /api/orders/:id responde 404 si no existe', async () => {
    // Pide un pedido inexistente y espera un 404.
    await request(app.getHttpServer()).get('/api/orders/PED-9999').expect(404);
  // Cierre de la prueba.
  });
// Cierre del grupo.
});
