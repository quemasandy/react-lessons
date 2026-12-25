// Suma (o resta, si `amount` es negativo) meses a un texto «AAAA-MM».
export function addMonths(month: string, amount: number): string {
  // Separa año y mes como números.
  const [year, monthNumber] = month.split('-').map(Number)
  // Cuenta los meses desde el año 0 para sumar sin pelear con diciembre y enero.
  const total = year * 12 + (monthNumber - 1) + amount
  // Recupera el año.
  const nextYear = Math.floor(total / 12)
  // Recupera el mes (1 a 12) y lo rellena con un cero.
  const nextMonth = String((total % 12) + 1).padStart(2, '0')
  // Une las dos partes.
  return `${nextYear}-${nextMonth}`
// Cierre de addMonths.
}

// Lista de `count` meses consecutivos que terminan en `lastMonth`, del más antiguo al más reciente.
export function monthsEndingAt(lastMonth: string, count: number): string[] {
  // Crea un arreglo de la longitud pedida y calcula cada mes hacia atrás.
  return Array.from({ length: count }, (_, index) => addMonths(lastMonth, index - count + 1))
// Cierre de monthsEndingAt.
}

// Trimestre de un mes, por ejemplo «2025-03» → «2025-T1».
export function quarterOf(month: string): string {
  // Separa año y mes.
  const [year, monthNumber] = month.split('-').map(Number)
  // Enero a marzo es T1, abril a junio T2, etc.
  return `${year}-T${Math.ceil(monthNumber / 3)}`
// Cierre de quarterOf.
}
