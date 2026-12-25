// Identificador único para enlazar etiqueta y control.
import { useId } from 'react'
// Formato del mes.
import { formatMonth } from '../../shared/format'
// Opciones y tipos de los filtros.
import { MARKET_OPTIONS, PERIOD_OPTIONS, type DashboardFilters as Filters, type MarketFilter, type PeriodMonths } from './types'

// Props de la barra de filtros.
type DashboardFiltersProps = {
  // Filtros actuales.
  filters: Filters
  // Avisa de un cambio.
  onChange: (changes: Partial<Filters>) => void
  // Último mes con datos, para decirlo en pantalla.
  lastClosedMonth: string | null
  // Si se están recargando datos.
  isRefreshing: boolean
// Cierre de las props.
}

// Barra única de filtros sobre todo el tablero: todos los números responden a la misma selección.
export function DashboardFilters({ filters, onChange, lastClosedMonth, isRefreshing }: DashboardFiltersProps) {
  // Id del selector de período.
  const periodId = useId()
  // Id del selector de mercado.
  const marketId = useId()
  // Marcado.
  return (
    // Formulario sin envío: cada cambio se aplica al momento.
    <form className="filters" aria-label="Filtros del tablero" onSubmit={(event) => event.preventDefault()}>
      {/* Período primero: es el filtro que más se usa. */}
      <div className="filters__field">
        {/* Etiqueta conectada por id. */}
        <label htmlFor={periodId}>Período</label>
        {/* Selector controlado: su valor sale de la dirección. */}
        <select id={periodId} value={filters.months} onChange={(event) => onChange({ months: Number(event.target.value) as PeriodMonths })}>
          {/* Una opción por período. */}
          {PERIOD_OPTIONS.map((months) => <option key={months} value={months}>Últimos {months} meses</option>)}
        {/* Cierre del selector. */}
        </select>
      {/* Cierre del campo. */}
      </div>
      {/* Mercado. */}
      <div className="filters__field">
        {/* Etiqueta. */}
        <label htmlFor={marketId}>Mercado</label>
        {/* Selector controlado. */}
        <select id={marketId} value={filters.market} onChange={(event) => onChange({ market: event.target.value as MarketFilter })}>
          {/* Una opción por mercado. */}
          {MARKET_OPTIONS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
        {/* Cierre del selector. */}
        </select>
      {/* Cierre del campo. */}
      </div>
      {/* Fecha de corte y aviso de recarga. */}
      <p className="filters__note" aria-live="polite">
        {/* Último mes cerrado. */}
        {lastClosedMonth ? `Datos cerrados hasta ${formatMonth(lastClosedMonth)}` : ''}
        {/* Aviso discreto mientras llegan datos nuevos. */}
        {isRefreshing ? ' · Actualizando…' : ''}
      {/* Cierre de la nota. */}
      </p>
    {/* Cierre del formulario. */}
    </form>
  // Cierre del JSX.
  )
// Cierre de DashboardFilters.
}
