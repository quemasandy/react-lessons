// Zod describe la forma de los datos y los valida en tiempo de ejecución.
import { z } from 'zod';
// Lista de estados válidos.
import { ORDER_STATUSES } from './order.js';

// Columnas por las que se puede ordenar la lista.
export const ORDER_SORT_FIELDS = ['createdAt', 'total', 'customer'] as const;

// Parámetros de consulta de GET /api/orders; en la URL todo llega como texto.
export const listOrdersQuerySchema = z.object({
  // Filtro por estado; si no viene, no se filtra.
  status: z.enum(ORDER_STATUSES).optional(),
  // Texto a buscar en el id o el cliente; se recortan los espacios.
  q: z.string().trim().max(100).optional(),
  // Columna de orden; por defecto la fecha.
  sortBy: z.enum(ORDER_SORT_FIELDS).default('createdAt'),
  // Dirección del orden; por defecto del más reciente al más antiguo.
  sortDir: z.enum(['asc', 'desc']).default('desc'),
  // Página pedida; `coerce` convierte "2" en 2.
  page: z.coerce.number().int().min(1).default(1),
  // Tamaño de página con un tope para que nadie pida un millón de filas.
  pageSize: z.coerce.number().int().min(1).max(100).default(10),
// Cierre del esquema; las claves desconocidas se descartan.
});

// Tipo de los parámetros ya validados, deducido del esquema.
export type ListOrdersQuery = z.infer<typeof listOrdersQuerySchema>;

// Cuerpo de PATCH /api/orders/:id/status.
export const updateOrderStatusSchema = z.object({
  // Nuevo estado; debe ser uno de la lista.
  status: z.enum(ORDER_STATUSES),
// Cierre del esquema.
});

// Tipo del cuerpo ya validado.
export type UpdateOrderStatus = z.infer<typeof updateOrderStatusSchema>;
