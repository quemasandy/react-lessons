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
    // Sin DATABASE_URL la API usa el repositorio en memoria, con datos predecibles.
    delete process.env.DATABASE_URL;
    // Sin pedidos automáticos para que los datos sean predecibles.
    process.env.SIMULATION_INTERVAL_MS = '0';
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

  // Sin parámetros responde la primera página de 10, del más reciente al más antiguo.
  it('GET /api/orders devuelve la primera página', async () => {
    // Hace la petición y espera un 200.
    const response = await request(app.getHttpServer()).get('/api/orders').expect(200);
    // Diez elementos en la página.
    expect(response.body.items).toHaveLength(10);
    // Sesenta pedidos en total, seis páginas.
    expect(response.body).toMatchObject({ total: 60, page: 1, pageSize: 10, pageCount: 6 });
    // El primero es el más reciente.
    expect(response.body.items[0].id).toBe('PED-1001');
  // Cierre de la prueba.
  });

  // El filtro por estado devuelve solo ese estado.
  it('filtra por estado', async () => {
    // Pide solo los pedidos enviados.
    const response = await request(app.getHttpServer()).get('/api/orders?status=enviado&pageSize=100').expect(200);
    // Uno de cada cinco pedidos está enviado.
    expect(response.body.total).toBe(12);
    // Todos tienen el estado pedido.
    expect(response.body.items.every((o: { status: string }) => o.status === 'enviado')).toBe(true);
  // Cierre de la prueba.
  });

  // La búsqueda no distingue mayúsculas.
  it('busca por cliente', async () => {
    // Busca «café» en minúsculas.
    const response = await request(app.getHttpServer()).get('/api/orders?q=caf%C3%A9&pageSize=100').expect(200);
    // Uno de cada seis pedidos es de ese cliente.
    expect(response.body.total).toBe(10);
  // Cierre de la prueba.
  });

  // Ordena por total de menor a mayor.
  it('ordena por total ascendente', async () => {
    // Pide el orden por total.
    const response = await request(app.getHttpServer()).get('/api/orders?sortBy=total&sortDir=asc').expect(200);
    // Extrae los totales.
    const totals = response.body.items.map((o: { total: number }) => o.total);
    // Comprueba que ya están ordenados.
    expect(totals).toEqual([...totals].sort((a: number, b: number) => a - b));
  // Cierre de la prueba.
  });

  // Un parámetro inválido responde 400 y no llega al servicio.
  it('responde 400 con una página inválida', async () => {
    // La página 0 no existe.
    await request(app.getHttpServer()).get('/api/orders?page=0').expect(400);
  // Cierre de la prueba.
  });

  // Un id que no existe responde 404.
  it('GET /api/orders/:id responde 404 si no existe', async () => {
    // Pide un pedido inexistente y espera un 404.
    await request(app.getHttpServer()).get('/api/orders/PED-9999').expect(404);
  // Cierre de la prueba.
  });
  // Cambiar el estado de un pedido pendiente funciona y queda guardado.
  it('PATCH /api/orders/:id/status cambia el estado', async () => {
    // PED-1001 empieza pendiente.
    const response = await request(app.getHttpServer()).patch('/api/orders/PED-1001/status').send({ status: 'preparando' }).expect(200);
    // La respuesta trae el estado nuevo.
    expect(response.body.status).toBe('preparando');
    // Una lectura posterior también.
    const read = await request(app.getHttpServer()).get('/api/orders/PED-1001').expect(200);
    // El cambio se guardó.
    expect(read.body.status).toBe('preparando');
  // Cierre de la prueba.
  });

  // Un pedido entregado no puede cambiar.
  it('responde 409 al cambiar un pedido entregado', async () => {
    // PED-1004 empieza entregado.
    await request(app.getHttpServer()).patch('/api/orders/PED-1004/status').send({ status: 'pendiente' }).expect(409);
  // Cierre de la prueba.
  });

  // Un estado que no existe responde 400.
  it('responde 400 con un estado desconocido', async () => {
    // «perdido» no está en la lista.
    await request(app.getHttpServer()).patch('/api/orders/PED-1001/status').send({ status: 'perdido' }).expect(400);
  // Cierre de la prueba.
  });

// Cierre del grupo.
});
