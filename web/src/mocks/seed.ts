import { demoAccounts } from '@/features/auth/model'
import { type Product } from '@/features/product/model'
import type { Order } from '@/features/orders/model'
import { quote } from '@/features/cart/pricing'

// Tanto las fincas como los lotes y las transacciones son ficticios.
export const coffees: Product[] = [
  {
    id: 'alto-loja',
    name: 'Alto Loja',
    region: 'Loja',
    farm: 'Finca Luz del Sur',
    altitude: 1850,
    variety: 'Typica Mejorado',
    process: 'Washed',
    roast: 'Light',
    notes: ['Jasmine', 'Peach', 'Honey'],
    price: 2200,
    stock: 36,
    bag: 'olive',
  },
  {
    id: 'nube-roja',
    name: 'Nube Roja',
    region: 'Pichincha',
    farm: 'Hacienda Nube Roja',
    altitude: 1650,
    variety: 'Bourbon',
    process: 'Natural',
    roast: 'Medium',
    notes: ['Red cherry', 'Cacao', 'Panela'],
    price: 2000,
    stock: 21,
    bag: 'clay',
  },
  {
    id: 'brisa-del-mar',
    name: 'Brisa del Mar',
    region: 'Manabí',
    farm: 'Finca Las Brisas',
    altitude: 580,
    variety: 'Caturra',
    process: 'Honey',
    roast: 'Medium',
    notes: ['Almond', 'Caramel', 'Orange'],
    price: 1800,
    stock: 42,
    bag: 'linen',
  },
  {
    id: 'isla-azul',
    name: 'Isla Azul',
    region: 'Galápagos',
    farm: 'Finca Marea Azul',
    altitude: 420,
    variety: 'Typica',
    process: 'Washed',
    roast: 'Light',
    notes: ['Bergamot', 'Honey', 'Peach'],
    price: 3200,
    stock: 8,
    bag: 'blue',
  },
  {
    id: 'bosque-de-luna',
    name: 'Bosque de Luna',
    region: 'Zamora Chinchipe',
    farm: 'Finca Luna Alta',
    altitude: 1520,
    variety: 'Sidra',
    process: 'Natural',
    roast: 'Light',
    notes: ['Red cherry', 'Jasmine', 'Guava'],
    price: 2600,
    stock: 6,
    bag: 'berry',
  },
  {
    id: 'valle-dorado',
    name: 'Valle Dorado',
    region: 'Loja',
    farm: 'Finca Luz del Sur',
    altitude: 1720,
    variety: 'Yellow Bourbon',
    process: 'Honey',
    roast: 'Medium',
    notes: ['Panela', 'Orange', 'Almond'],
    price: 2400,
    stock: 14,
    bag: 'gold',
  },
  {
    id: 'cacao-de-costa',
    name: 'Cacao de Costa',
    region: 'Manabí',
    farm: 'Finca Las Brisas',
    altitude: 670,
    variety: 'Castillo',
    process: 'Natural',
    roast: 'Dark',
    notes: ['Cacao', 'Caramel', 'Walnut'],
    price: 1600,
    stock: 32,
    bag: 'walnut',
  },
  {
    id: 'monte-verde',
    name: 'Monte Verde',
    region: 'Pichincha',
    farm: 'Finca Monte Claro',
    altitude: 1900,
    variety: 'Geisha',
    process: 'Washed',
    roast: 'Light',
    notes: ['Jasmine', 'Bergamot', 'Lime'],
    price: 3500,
    stock: 0,
    bag: 'sage',
  },
]
export function seed() {
  const orders: Order[] = Array.from({ length: 12 }, (_, index) => {
    const product = coffees[(index * 3) % 7]
    const line = {
      id: product.id,
      quantity: 1 + (index % 3),
      size: '250 g',
      grind: 'Whole bean',
    } as const
    const { subtotal, discount, delivery, total } = quote(coffees, [line], false)
    const { name, email } =
      index % 4 === 0
        ? demoAccounts[0]
        : { name: `Guest ${index}`, email: `coffee${index}@example.test` }
    return {
      id: `LZ-${1030 - index}`,
      owner: index % 4 === 0 ? email : null,
      contact: { name, email },
      address: {
        street: '12 Sample Lane',
        country: 'United States',
        city: 'Seattle',
        province: 'WA',
        postal: '98101',
      },
      shipping: 'Standard',
      date: new Date(Date.now() - index * 86400000 * 2).toISOString(),
      status: index < 2 ? 'Processing' : index < 5 ? 'Shipped' : 'Delivered',
      items: [{ ...line, name: product.name, amount: subtotal }],
      subtotal,
      discount,
      delivery,
      total,
    }
  })
  return {
    products: coffees,
    orders,
    users: demoAccounts,
    session: null as string | null,
    subscribers: [] as string[],
  }
}
