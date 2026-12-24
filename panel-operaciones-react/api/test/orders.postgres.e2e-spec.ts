// Implementación que se prueba contra un PostgreSQL de verdad.
import { PrismaOrdersRepository } from '../src/orders/prisma-orders.repository.js';
// Valores por defecto de la consulta.
import { listOrdersQuerySchema } from '../src/orders/orders.schemas.js';

// URL de una base de pruebas; si no está definida, este grupo se salta.
const url = process.env.TEST_DATABASE_URL;

// Pruebas del repositorio de PostgreSQL. Ejecuta: TEST_DATABASE_URL=... npm run test:e2e
describe.runIf(url)('PrismaOrdersRepository (PostgreSQL)', () => {
  // Repositorio conectado a la base de pruebas.
  let repository: PrismaOrdersRepository;
  // Cliente único para que las pruebas no choquen con datos existentes.
  const customer = `Cliente E2E ${Date.now()}`;

  // Conecta antes de las pruebas.
  beforeAll(() => {
    // `url` existe porque el grupo solo corre si está definida.
    repository = new PrismaOrdersRepository(url!);
  // Cierre de beforeAll.
  });

  // Cierra la conexión al terminar.
  afterAll(async () => {
    // Libera el grupo de conexiones.
    await repository.onModuleDestroy();
  // Cierre de afterAll.
  });

  // Crear, buscar, cambiar y leer de vuelta: el recorrido completo en SQL.
  it('crea, filtra y actualiza pedidos en la base', async () => {
    // INSERT con número y fecha puestos por la base.
    const created = await repository.create({ customer, total: 19.99 });
    // El pedido nuevo empieza pendiente y conserva los centavos exactos.
    expect(created).toMatchObject({ customer, status: 'pendiente', total: 19.99 });
    // Búsqueda por cliente sin distinguir mayúsculas.
    const page = await repository.findPage(listOrdersQuerySchema.parse({ q: customer.toUpperCase() }));
    // Aparece el pedido creado.
    expect(page.items.map((order) => order.id)).toContain(created.id);
    // UPDATE del estado.
    const updated = await repository.updateStatus(created.id, 'preparando');
    // El cambio se aplicó y se devuelve.
    expect(updated).toMatchObject({ kind: 'updated', changed: true, order: { status: 'preparando' } });
    // Y se lee de vuelta.
    expect((await repository.findById(created.id))?.status).toBe('preparando');
  // Cierre de la prueba.
  });

  // Un id con otra forma o inexistente no rompe nada.
  it('trata como inexistentes los ids que no existen', async () => {
    // Forma inválida.
    expect(await repository.findById('no-es-un-id')).toBeUndefined();
    // Número que no existe.
    expect(await repository.updateStatus('PED-999999', 'enviado')).toEqual({ kind: 'not_found' });
  // Cierre de la prueba.
  });
  // La regla de estados finales vive en el UPDATE: un pedido entregado no vuelve atrás aunque el servicio no lo revise.
  it('no cambia un pedido que ya está en un estado final', async () => {
    // Pedido nuevo.
    const order = await repository.create({ customer, total: 5 });
    // Lo entrega.
    expect(await repository.updateStatus(order.id, 'entregado')).toMatchObject({ kind: 'updated', changed: true });
    // Intentar reabrirlo devuelve «final» y no lo toca.
    expect(await repository.updateStatus(order.id, 'preparando')).toMatchObject({ kind: 'final', order: { status: 'entregado' } });
  // Cierre de la prueba.
  });

  // Dos cambios a la vez sobre el mismo pedido: nunca termina reabierto.
  it('resuelve cambios simultáneos sin reabrir un pedido final', async () => {
    // Pedido nuevo, pendiente.
    const order = await repository.create({ customer, total: 7 });
    // Lanza las dos escrituras sin esperar a ninguna.
    await Promise.all([repository.updateStatus(order.id, 'entregado'), repository.updateStatus(order.id, 'preparando')]);
    // Estado final tras ambas.
    const final = (await repository.findById(order.id))?.status;
    // O ganó «preparando» y luego se entregó, o se entregó primero y «preparando» fue rechazado: en ambos casos queda entregado.
    expect(final).toBe('entregado');
  // Cierre de la prueba.
  });

  // La búsqueda parcial por id funciona igual que en memoria.
  it('encuentra pedidos por parte del id', async () => {
    // «PED-100» coincide con PED-1001 … PED-1009 de la semilla.
    const page = await repository.findPage(listOrdersQuerySchema.parse({ q: 'PED-100', pageSize: 100 }))
    // Están los nueve.
    expect(page.items.filter((item) => /^PED-100\d$/.test(item.id))).toHaveLength(9);
  // Cierre de la prueba.
  });

  // Pedir el estado que ya tiene, mientras otra petición lo avanza, no se confunde con un rechazo por estado final.
  it('no responde «final» cuando el pedido sigue abierto', async () => {
    // Pedido nuevo, pendiente.
    const order = await repository.create({ customer, total: 9 });
    // Una petición pide «pendiente» (sin cambio) y otra lo pasa a «preparando», a la vez.
    const [same, advance] = await Promise.all([repository.updateStatus(order.id, 'pendiente'), repository.updateStatus(order.id, 'preparando')]);
    // Ninguna de las dos es un rechazo por estado final.
    expect([same.kind, advance.kind]).toEqual(['updated', 'updated']);
  // Cierre de la prueba.
  });

// Cierre del grupo.
});
