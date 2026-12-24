// Repositorio que se prueba.
import { OrdersRepository } from './orders.repository.js';

// Pruebas unitarias del repositorio en memoria; no hace falta Nest para probar una clase simple.
describe('OrdersRepository', () => {
  // La lista sale ordenada de la más reciente a la más antigua.
  it('findAll devuelve los pedidos del más reciente al más antiguo', () => {
    // Crea el repositorio a mano.
    const repository = new OrdersRepository();
    // Lee todos los pedidos.
    const orders = repository.findAll();
    // Cada fecha es mayor o igual que la siguiente.
    for (let i = 1; i < orders.length; i++) {
      // Compara textos ISO, que se ordenan igual que las fechas.
      expect(orders[i - 1].createdAt >= orders[i].createdAt).toBe(true);
    // Cierre del for.
    }
  // Cierre de la prueba.
  });

  // Un id desconocido no lanza error, devuelve undefined.
  it('findById devuelve undefined si el pedido no existe', () => {
    // Crea el repositorio y busca un id inexistente.
    expect(new OrdersRepository().findById('PED-0000')).toBeUndefined();
  // Cierre de la prueba.
  });
// Cierre del grupo.
});
