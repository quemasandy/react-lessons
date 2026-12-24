// Formato de precios: la API trabaja en centavos y aquí los mostramos en dólares.

// Formateador reutilizable para dólares con convenciones de Ecuador.
const formatter = new Intl.NumberFormat('es-EC', { style: 'currency', currency: 'USD' });

// Convierte 1450 en "$14,50".
export function formatCents(cents: number): string {
  // Dividimos entre 100 solo al mostrar; los cálculos siguen en enteros.
  return formatter.format(cents / 100);
} // Cierra el bloque.
