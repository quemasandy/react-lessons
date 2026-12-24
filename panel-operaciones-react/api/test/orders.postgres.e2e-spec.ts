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
    // El cambio se devuelve.
    expect(updated?.status).toBe('preparando');
    // Y se lee de vuelta.
    expect((await repository.findById(created.id))?.status).toBe('preparando');
  // Cierre de la prueba.
  });

  // Un id con otra forma o inexistente no rompe nada.
  it('devuelve undefined para ids que no existen', async () => {
    // Forma inválida.
    expect(await repository.findById('no-es-un-id')).toBeUndefined();
    // Número que no existe.
    expect(await repository.updateStatus('PED-999999', 'enviado')).toBeUndefined();
  // Cierre de la prueba.
  });
// Cierre del grupo.
});
