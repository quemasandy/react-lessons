// Formateador de dinero en dólares con convenciones de Ecuador; se crea una vez y se reutiliza.
const currencyFormatter = new Intl.NumberFormat('es-EC', { style: 'currency', currency: 'USD' })

// Formateador de hora con horas y minutos.
const timeFormatter = new Intl.DateTimeFormat('es-EC', { hour: '2-digit', minute: '2-digit' })

// Convierte 12.5 en «$12,50».
export function formatCurrency(amount: number): string {
  // Delegamos en Intl para no escribir el formato a mano.
  return currencyFormatter.format(amount)
// Cierre de formatCurrency.
}

// Convierte una fecha ISO en una hora legible, por ejemplo «14:05».
export function formatTime(isoDate: string): string {
  // Crea la fecha a partir del texto y la formatea.
  return timeFormatter.format(new Date(isoDate))
// Cierre de formatTime.
}
