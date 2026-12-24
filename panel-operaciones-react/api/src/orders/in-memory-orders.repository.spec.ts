// Implementación que se prueba.
import { InMemoryOrdersRepository } from './in-memory-orders.repository.js';
// Valores por defecto de la consulta.
import { listOrdersQuerySchema } from './orders.schemas.js';

// Pruebas unitarias del repositorio en memoria; no hace falta Nest para probar una clase simple.
describe('InMemoryOrdersRepository', () => {
  // La lista sale ordenada de la más reciente a la más antigua por defecto.
  it('findPage devuelve los pedidos del más reciente al más antiguo', async () => {
    // Consulta con los valores por defecto del esquema.
    const page = await new InMemoryOrdersRepository().findPage(listOrdersQuerySchema.parse({}));
    // Cada fecha es mayor o igual que la siguiente.
    for (let i = 1; i < page.items.length; i++) {
      // Compara textos ISO, que se ordenan igual que las fechas.
      expect(page.items[i - 1].createdAt >= page.items[i].createdAt).toBe(true);
    // Cierre del for.
    }
  // Cierre de la prueba.
  });

  // Un id desconocido no lanza error, devuelve undefined.
  it('findById devuelve undefined si el pedido no existe', async () => {
    // Crea el repositorio y busca un id inexistente.
    expect(await new InMemoryOrdersRepository().findById('PED-0000')).toBeUndefined();
  // Cierre de la prueba.
  });

  // Los pedidos nuevos toman el siguiente número.
  it('create asigna el siguiente id', async () => {
    // Hay 60 pedidos de ejemplo, del 1001 al 1060.
    const order = await new InMemoryOrdersRepository().create({ customer: 'Kiosco Ficticio', total: 12 });
    // El siguiente es el 1061.
    expect(order).toMatchObject({ id: 'PED-1061', status: 'pendiente' });
  // Cierre de la prueba.
  });
  // Un pedido entregado no se reabre.
  it('updateStatus no cambia un pedido en estado final', async () => {
    // PED-1004 empieza entregado en los datos de ejemplo.
    const result = await new InMemoryOrdersRepository().updateStatus('PED-1004', 'pendiente');
    // Devuelve «final» con el estado intacto.
    expect(result).toMatchObject({ kind: 'final', order: { status: 'entregado' } });
  // Cierre de la prueba.
  });

// Cierre del grupo.
});
