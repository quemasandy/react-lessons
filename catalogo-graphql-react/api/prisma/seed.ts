// Seed: carga productos de ejemplo para tener algo que mostrar en el catálogo.

// Carga DATABASE_URL desde .env antes de conectar.
import 'dotenv/config';
// Adaptador de Prisma 7 que habla con PostgreSQL mediante el paquete pg.
import { PrismaPg } from '@prisma/adapter-pg';
// Cliente tipado que generó `prisma generate`.
import { PrismaClient } from '../src/generated/prisma/client';

// Creamos el cliente con el adaptador y la URL de la base.
const prisma = new PrismaClient({
  // El adaptador recibe la cadena de conexión de PostgreSQL.
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
}); // Cierra el bloque.

// Tipo de cada producto de ejemplo: los mismos campos que pide la tabla Product.
type SeedProduct = {
  // Nombre único del producto.
  name: string;
  // Descripción corta.
  description: string;
  // Categoría para los filtros.
  category: string;
  // Precio en centavos.
  priceCents: number;
  // Unidades disponibles.
  stock: number;
}; // Cierra el bloque.

// Lista de productos ficticios de una tienda de café.
const products: SeedProduct[] = [
  // Cafés en grano.
  { name: 'Café de Loja 500 g', description: 'Tueste medio con notas de panela y cacao.', category: 'Café', priceCents: 1450, stock: 25 },
  // Otro café, con poco stock para probar el error de stock insuficiente.
  { name: 'Café de Zaruma 250 g', description: 'Edición limitada, tueste claro y acidez brillante.', category: 'Café', priceCents: 1890, stock: 3 },
  // Café molido.
  { name: 'Café molido para prensa 340 g', description: 'Molienda gruesa lista para prensa francesa.', category: 'Café', priceCents: 990, stock: 40 },
  // Café descafeinado.
  { name: 'Descafeinado suave 250 g', description: 'Proceso con agua, sin químicos.', category: 'Café', priceCents: 1190, stock: 12 },
  // Café agotado: sirve para mostrar el estado "sin stock".
  { name: 'Geisha de altura 100 g', description: 'Microlote floral. Vuelve pronto.', category: 'Café', priceCents: 3200, stock: 0 },
  // Accesorios.
  { name: 'Prensa francesa 1 L', description: 'Vidrio de borosilicato y filtro de acero.', category: 'Accesorios', priceCents: 3490, stock: 8 },
  // Otro accesorio.
  { name: 'Molino manual de cerámica', description: 'Muelas cerámicas con ajuste de molienda.', category: 'Accesorios', priceCents: 4290, stock: 5 },
  // Otro accesorio.
  { name: 'Filtros de papel V60 (100 u.)', description: 'Filtros cónicos de papel blanco.', category: 'Accesorios', priceCents: 690, stock: 60 },
  // Otro accesorio.
  { name: 'Hervidor cuello de cisne', description: 'Control de vertido preciso para métodos de filtro.', category: 'Accesorios', priceCents: 5590, stock: 4 },
  // Otro accesorio.
  { name: 'Taza de cerámica artesanal', description: 'Hecha a mano en Cuenca, 300 ml.', category: 'Accesorios', priceCents: 1290, stock: 18 },
  // Tés e infusiones.
  { name: 'Guayusa en hebras 100 g', description: 'Infusión amazónica con cafeína natural.', category: 'Té e infusiones', priceCents: 850, stock: 30 },
  // Otro té.
  { name: 'Té verde sencha 80 g', description: 'Hoja entera de cosecha temprana.', category: 'Té e infusiones', priceCents: 1050, stock: 15 },
  // Otro té.
  { name: 'Hierbaluisa y menta 50 g', description: 'Mezcla relajante para la tarde.', category: 'Té e infusiones', priceCents: 620, stock: 22 },
  // Otro té.
  { name: 'Chai especiado 120 g', description: 'Té negro con canela, cardamomo y jengibre.', category: 'Té e infusiones', priceCents: 1150, stock: 9 },
]; // Cierra el bloque.

// Función principal del seed.
async function main(): Promise<void> {
  // Recorremos cada producto de la lista.
  for (const product of products) {
    // upsert crea el producto o lo actualiza si ya existe, así el seed se puede repetir.
    await prisma.product.upsert({
      // Buscamos por el nombre, que es único.
      where: { name: product.name },
      // Si existe, restauramos sus datos de ejemplo.
      update: product,
      // Si no existe, lo creamos.
      create: product,
    }); // Cierra el bloque.
  } // Cierra el bloque.
  // Informamos cuántos productos quedaron cargados.
  console.log(`Seed listo: ${products.length} productos.`);
} // Cierra el bloque.

// Ejecutamos el seed.
main()
  // Si algo falla, mostramos el error y salimos con código distinto de cero.
  .catch((error: unknown) => {
    // Imprime el error en la terminal.
    console.error(error);
    // Marca el proceso como fallido.
    process.exitCode = 1;
  }) // Cierra el bloque.
  // Pase lo que pase, cerramos la conexión con la base.
  .finally(() => prisma.$disconnect());
