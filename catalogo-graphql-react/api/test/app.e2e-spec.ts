// Pruebas de punta a punta: levantan la API real y le envían consultas GraphQL por HTTP contra PostgreSQL.

// Funciones de prueba de Vitest.
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
// Carga la URL de la base de pruebas (el global-setup corre en otro proceso).
import { config } from 'dotenv';
// Tipo de la aplicación de NestJS.
import type { INestApplication } from '@nestjs/common';
// Crea un módulo de pruebas con la misma configuración que la app real.
import { Test } from '@nestjs/testing';
// supertest envía peticiones HTTP a la app sin abrir un puerto real.
import request from 'supertest';
// Módulo raíz y pipe de validación.
import { AppModule } from '../src/app.module';
import { createValidationPipe } from '../src/common/validation'; // Importa createValidationPipe.
// Prisma para preparar y revisar los datos.
import { PrismaService } from '../src/prisma/prisma.service';

// Cargamos .env.test en este proceso antes de crear Prisma.
config({ path: '.env.test', override: true, quiet: true });

// Respuesta GraphQL genérica.
type GqlResponse<T> = { data?: T; errors?: { message: string; extensions: Record<string, any> }[] };

// App y Prisma compartidos por todas las pruebas.
let app: INestApplication;
// Cliente de la base.
let prisma: PrismaService;

// Envía una operación GraphQL y devuelve el cuerpo de la respuesta.
async function gql<T = any>(query: string, variables: Record<string, unknown> = {}): Promise<GqlResponse<T>> {
  // POST /graphql con la consulta y sus variables.
  const response = await request(app.getHttpServer()).post('/graphql').send({ query, variables });
  // GraphQL responde 200 aunque haya errores de negocio (van en "errors").
  return response.body as GqlResponse<T>;
} // Cierra el bloque.

// Mutación que usan varias pruebas.
const CREATE_ORDER = `mutation Create($input: CreateOrderInput!) { # Mutación Create.
  createOrder(input: $input) { id status totalCents items { quantity unitPriceCents subtotalCents product { id stock } } } # Campos pedidos.
}`; // Cierra la operación y el texto.

// Mutación de cambio de estado.
const UPDATE_STATUS = `mutation Update($input: UpdateOrderStatusInput!) { # Mutación Update.
  updateOrderStatus(input: $input) { id status allowedTransitions } # Campos pedidos.
}`; // Cierra la operación y el texto.

// Ids de los productos de prueba.
let ids: Record<'cafe' | 'molino' | 'agotado' | 'ultimo', string>;

// Antes de todo: arrancamos la app como en main.ts.
beforeAll(async () => {
  // Compilamos el módulo raíz.
  const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
  // Creamos la app.
  app = moduleRef.createNestApplication();
  // Mismo pipe de validación que en producción.
  app.useGlobalPipes(createValidationPipe());
  // Inicializa módulos y conexiones.
  await app.init();
  // Obtenemos Prisma del contenedor de NestJS.
  prisma = app.get(PrismaService);
}); // Cierra el bloque.

// Antes de cada prueba: datos limpios y conocidos.
beforeEach(async () => {
  // Vaciamos las tablas (CASCADE borra también las líneas de pedido).
  await prisma.$executeRawUnsafe('TRUNCATE "OrderItem", "Order", "Product" RESTART IDENTITY CASCADE');
  // Creamos cuatro productos con stock controlado.
  const [cafe, molino, agotado, ultimo] = await prisma.product.createManyAndReturn({
    // Datos de prueba.
    data: [
      // Mucho stock.
      { name: 'A Café', description: 'd', category: 'Café', priceCents: 1000, stock: 10 },
      // Poco stock.
      { name: 'B Molino', description: 'd', category: 'Accesorios', priceCents: 4000, stock: 2 },
      // Sin stock.
      { name: 'C Agotado', description: 'd', category: 'Café', priceCents: 500, stock: 0 },
      // Tres unidades para la prueba de concurrencia.
      { name: 'D Último', description: 'd', category: 'Café', priceCents: 700, stock: 3 },
    ], // Cierra el bloque.
  }); // Cierra el bloque.
  // Guardamos los ids.
  ids = { cafe: cafe.id, molino: molino.id, agotado: agotado.id, ultimo: ultimo.id };
}); // Cierra el bloque.

// Al final: cerramos la app y sus conexiones.
afterAll(async () => {
  // Apaga NestJS (y Prisma por onModuleDestroy).
  await app?.close();
}); // Cierra el bloque.

// Pruebas del catálogo.
describe('catálogo', () => {
  // Paginación por cursor.
  it('pagina con cursores', async () => {
    // Consulta de una página.
    const query = `query($after: String) { products(first: 2, after: $after) { totalCount pageInfo { hasNextPage endCursor } edges { node { name } } } }`;
    // Primera página.
    const first = await gql(query);
    // Nombres en orden alfabético y hay más páginas.
    expect(first.data.products.edges.map((e: any) => e.node.name)).toEqual(['A Café', 'B Molino']);
    // Hay más productos.
    expect(first.data.products.pageInfo.hasNextPage).toBe(true);
    // Total de productos.
    expect(first.data.products.totalCount).toBe(4);
    // Segunda página usando el cursor final de la primera.
    const second = await gql(query, { after: first.data.products.pageInfo.endCursor });
    // Siguen los dos restantes y no hay más.
    expect(second.data.products.edges.map((e: any) => e.node.name)).toEqual(['C Agotado', 'D Último']);
    // Era la última página.
    expect(second.data.products.pageInfo.hasNextPage).toBe(false);
  }); // Cierra el bloque.

  // Filtros combinados.
  it('filtra por categoría y oculta los agotados', async () => {
    // Café con stock.
    const res = await gql(`{ products(filter: { category: "Café", inStockOnly: true }) { edges { node { name inStock } } } }`);
    // Queda fuera "C Agotado".
    expect(res.data.products.edges.map((e: any) => e.node.name)).toEqual(['A Café', 'D Último']);
  }); // Cierra el bloque.
}); // Cierra el bloque.

// Pruebas de pedidos.
describe('createOrder', () => {
  // Camino feliz.
  it('crea el pedido, calcula el total y descuenta el stock', async () => {
    // Tres unidades de café en dos líneas y una de molino.
    const res = await gql(CREATE_ORDER, {
      // Datos del pedido.
      input: { customerName: ' Ana ', customerEmail: 'ANA@example.com', items: [{ productId: ids.cafe, quantity: 1 }, { productId: ids.molino, quantity: 1 }, { productId: ids.cafe, quantity: 2 }] },
    }); // Cierra el bloque.
    // Sin errores.
    expect(res.errors).toBeUndefined();
    // 3 × 1000 + 1 × 4000.
    expect(res.data.createOrder.totalCents).toBe(7000);
    // Empieza pendiente.
    expect(res.data.createOrder.status).toBe('PENDING');
    // Las dos líneas de café se juntaron en una.
    expect(res.data.createOrder.items).toHaveLength(2);
    // El stock bajó en la base.
    expect((await prisma.product.findUniqueOrThrow({ where: { id: ids.cafe } })).stock).toBe(7);
    // Y el nombre y el correo se normalizaron.
    expect(await prisma.order.findFirstOrThrow()).toMatchObject({ customerName: 'Ana', customerEmail: 'ana@example.com' });
  }); // Cierra el bloque.

  // Stock insuficiente: error claro y nada guardado.
  it('rechaza el pedido sin tocar nada si falta stock', async () => {
    // Una línea válida y dos que no alcanzan.
    const res = await gql(CREATE_ORDER, {
      // Datos del pedido.
      input: { customerName: 'Ana', customerEmail: 'ana@example.com', items: [{ productId: ids.cafe, quantity: 1 }, { productId: ids.molino, quantity: 5 }, { productId: ids.agotado, quantity: 1 }] },
    }); // Cierra el bloque.
    // Código estable para el frontend.
    expect(res.errors?.[0].extensions.code).toBe('INSUFFICIENT_STOCK');
    // Informa de las DOS líneas que fallan, con lo que queda de cada una.
    expect(res.errors?.[0].extensions.shortages.map((s: any) => [s.productName, s.available])).toEqual(
      // Orden por id, así que comparamos como conjunto.
      expect.arrayContaining([['B Molino', 2], ['C Agotado', 0]]),
    ); // Cierra el paréntesis.
    // La transacción se deshizo: el café no se descontó...
    expect((await prisma.product.findUniqueOrThrow({ where: { id: ids.cafe } })).stock).toBe(10);
    // ...y no hay pedidos.
    expect(await prisma.order.count()).toBe(0);
  }); // Cierra el bloque.

  // Validación de entrada.
  it('devuelve BAD_USER_INPUT con los campos que fallan', async () => {
    // Correo inválido y cantidad cero.
    const res = await gql(CREATE_ORDER, { input: { customerName: 'Ana', customerEmail: 'no-es-correo', items: [{ productId: ids.cafe, quantity: 0 }] } });
    // Código de validación.
    expect(res.errors?.[0].extensions.code).toBe('BAD_USER_INPUT');
    // Campos señalados.
    expect(res.errors?.[0].extensions.fields.map((f: any) => f.field)).toEqual(['customerEmail', 'items.0.quantity']);
  }); // Cierra el bloque.

  // Producto inexistente.
  it('devuelve NOT_FOUND si el producto no existe', async () => {
    // UUID válido pero sin fila.
    const res = await gql(CREATE_ORDER, { input: { customerName: 'Ana', customerEmail: 'ana@example.com', items: [{ productId: '00000000-0000-4000-8000-000000000000', quantity: 1 }] } });
    // Código de recurso inexistente.
    expect(res.errors?.[0].extensions.code).toBe('NOT_FOUND');
  }); // Cierra el bloque.

  // Carrera: dos compras simultáneas por las mismas últimas unidades.
  it('no vende de más cuando dos pedidos compiten por el último stock', async () => {
    // Cada pedido quiere 2 de las 3 unidades.
    const input = (name: string) => ({ input: { customerName: name, customerEmail: 'x@example.com', items: [{ productId: ids.ultimo, quantity: 2 }] } });
    // Los enviamos a la vez.
    const results = await Promise.all([gql(CREATE_ORDER, input('Uno')), gql(CREATE_ORDER, input('Dos'))]);
    // Exactamente uno gana.
    expect(results.filter((r) => r.data?.createOrder).length).toBe(1);
    // El otro recibe el error de stock.
    expect(results.find((r) => r.errors)?.errors?.[0].extensions.code).toBe('INSUFFICIENT_STOCK');
    // Queda una unidad: nunca negativa.
    expect((await prisma.product.findUniqueOrThrow({ where: { id: ids.ultimo } })).stock).toBe(1);
  }); // Cierra el bloque.

  // Dos mutaciones en la misma petición: el DataLoader no debe devolver el stock viejo en la segunda.
  it('devuelve el stock actualizado en cada mutación de una misma petición', async () => {
    // GraphQL ejecuta las mutaciones con alias una tras otra, compartiendo el contexto (y los loaders).
    const res = await gql(`mutation Two($a: CreateOrderInput!, $b: CreateOrderInput!) { # Dos mutaciones en una sola operación.
      first: createOrder(input: $a) { items { product { stock } } } # Primera compra.
      second: createOrder(input: $b) { items { product { stock } } } # Segunda compra.
    }`, { // Cierra la operación y abre las variables.
      // Primera compra: 1 unidad de café (10 → 9).
      a: { customerName: 'Uno', customerEmail: 'uno@example.com', items: [{ productId: ids.cafe, quantity: 1 }] },
      // Segunda compra: 2 unidades más (9 → 7).
      b: { customerName: 'Dos', customerEmail: 'dos@example.com', items: [{ productId: ids.cafe, quantity: 2 }] },
    }); // Cierra la llamada.
    // Cada resultado muestra el stock que quedó justo después de esa compra.
    expect([res.data.first.items[0].product.stock, res.data.second.items[0].product.stock]).toEqual([9, 7]);
  }); // Cierra la prueba.
}); // Cierra el grupo.

// Pruebas de estados.
describe('updateOrderStatus', () => {
  // Crea un pedido de dos cafés para las pruebas de estado.
  async function createOrder(): Promise<string> {
    // Pedido sencillo.
    const res = await gql(CREATE_ORDER, { input: { customerName: 'Ana', customerEmail: 'ana@example.com', items: [{ productId: ids.cafe, quantity: 2 }] } });
    // Devolvemos su id.
    return res.data.createOrder.id;
  } // Cierra el bloque.

  // Camino feliz.
  it('sigue el ciclo PENDING → CONFIRMED → SHIPPED → DELIVERED', async () => {
    // Pedido nuevo.
    const orderId = await createOrder();
    // Recorremos los estados en orden.
    for (const status of ['CONFIRMED', 'SHIPPED', 'DELIVERED']) {
      // Cambiamos el estado.
      const res = await gql(UPDATE_STATUS, { input: { orderId, status } });
      // El estado cambió.
      expect(res.data.updateOrderStatus.status).toBe(status);
    } // Cierra el bloque.
  }); // Cierra el bloque.

  // Transición prohibida.
  it('rechaza un salto de estado inválido y dice cuáles se permiten', async () => {
    // Pedido nuevo.
    const orderId = await createOrder();
    // Intentamos entregarlo sin confirmar ni enviar.
    const res = await gql(UPDATE_STATUS, { input: { orderId, status: 'DELIVERED' } });
    // Código de transición inválida con las opciones.
    expect(res.errors?.[0].extensions).toMatchObject({ code: 'INVALID_STATUS_TRANSITION', from: 'PENDING', allowed: ['CONFIRMED', 'CANCELLED'] });
  }); // Cierra el bloque.

  // Cancelar devuelve el stock.
  it('al cancelar devuelve las unidades al catálogo', async () => {
    // Pedido de dos cafés (stock 10 → 8).
    const orderId = await createOrder();
    // Cancelamos.
    const res = await gql(UPDATE_STATUS, { input: { orderId, status: 'CANCELLED' } });
    // Ya no hay transiciones posibles.
    expect(res.data.updateOrderStatus.allowedTransitions).toEqual([]);
    // El stock volvió a 10.
    expect((await prisma.product.findUniqueOrThrow({ where: { id: ids.cafe } })).stock).toBe(10);
  }); // Cierra el bloque.
}); // Cierra el bloque.
