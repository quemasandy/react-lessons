// Formateador de dinero en dólares sin decimales, con convenciones de Ecuador.
const currencyFormatter = new Intl.NumberFormat('es-EC', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 })
// Formateador compacto de dinero: 1.250.000 se lee «1,3 M US$».
const compactCurrencyFormatter = new Intl.NumberFormat('es-EC', { style: 'currency', currency: 'USD', notation: 'compact', minimumFractionDigits: 0, maximumFractionDigits: 1 })
// Formateador de porcentajes con un decimal.
const percentFormatter = new Intl.NumberFormat('es-EC', { style: 'percent', minimumFractionDigits: 1, maximumFractionDigits: 1 })
// Formateador de números enteros con separador de miles.
const integerFormatter = new Intl.NumberFormat('es-EC', { maximumFractionDigits: 0 })
// Formateador de números con un decimal, para razones como 3,2×.
const decimalFormatter = new Intl.NumberFormat('es-EC', { minimumFractionDigits: 1, maximumFractionDigits: 1 })
// Formateador del nombre corto de un mes y su año, por ejemplo «nov 2026».
const monthFormatter = new Intl.DateTimeFormat('es-EC', { month: 'short', year: 'numeric', timeZone: 'UTC' })

// Convierte 12500 en «$12.500».
export function formatCurrency(amount: number): string {
  // Delegamos en Intl para no escribir el formato a mano.
  return currencyFormatter.format(amount)
// Cierre de formatCurrency.
}

// Convierte 1250000 en un texto corto para tarjetas y ejes.
export function formatCompactCurrency(amount: number): string {
  // Usa la notación compacta del idioma.
  return compactCurrencyFormatter.format(amount)
// Cierre de formatCompactCurrency.
}

// Convierte 0.253 en «25,3 %».
export function formatPercent(ratio: number): string {
  // Intl multiplica por 100 y añade el símbolo.
  return percentFormatter.format(ratio)
// Cierre de formatPercent.
}

// Convierte 1234.4 en «1.234».
export function formatInteger(value: number): string {
  // Redondea y añade separadores de miles.
  return integerFormatter.format(value)
// Cierre de formatInteger.
}

// Convierte 3.24 en «3,2».
export function formatDecimal(value: number): string {
  // Un decimal fijo.
  return decimalFormatter.format(value)
// Cierre de formatDecimal.
}

// Convierte «2026-11» en «nov 2026».
export function formatMonth(month: string): string {
  // Separa año y mes del texto.
  const [year, monthNumber] = month.split('-').map(Number)
  // Crea la fecha del primer día del mes en UTC para que la zona horaria no la mueva de mes.
  return monthFormatter.format(new Date(Date.UTC(year, monthNumber - 1, 1)))
// Cierre de formatMonth.
}

// Versión más corta para ejes: «nov 26».
export function formatMonthShort(month: string): string {
  // Reutiliza el formato largo y recorta el año a dos cifras.
  return formatMonth(month).replace(/(\d{2})(\d{2})$/, '$2')
// Cierre de formatMonthShort.
}
