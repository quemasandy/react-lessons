// Hooks de React: carga diferida, memorización y frontera de carga.
import { lazy, Suspense, useMemo } from 'react'
// Formatos para los gráficos.
import { formatCompactCurrency, formatCurrency, formatDecimal, formatInteger, formatPercent } from '../../shared/format'
// Gráfico de burn.
import { BurnChart } from './charts/BurnChart'
// Mapa de calor de cohortes.
import { CohortHeatmap } from './charts/CohortHeatmap'
// Barras horizontales.
import { HorizontalBarChart } from './charts/HorizontalBarChart'
// Serie mensual con meta.
import { MonthlyLineChart } from './charts/MonthlyLineChart'
// MRR por mercado.
import { MrrByMarketChart } from './charts/MrrByMarketChart'
// Puente del MRR.
import { MrrMovementsChart } from './charts/MrrMovementsChart'
// Encuesta NPS.
import { NpsChart } from './charts/NpsChart'
// Alertas.
import { AlertsPanel } from './components/AlertsPanel'
// Tarjeta de KPI.
import { KpiCard } from './components/KpiCard'
// Mensajes de estado.
import { StateMessage } from './components/StateMessage'
// Barra de filtros.
import { DashboardFilters } from './DashboardFilters'
// Cálculo de las tarjetas.
import { buildKpiSummaries } from './kpis/calculations'
// Fichas y títulos de sección.
import { getDefinition, SECTION_TITLES, type KpiSection } from './kpis/definitions'
// Series de los gráficos.
import { buildCohorts, buildHeadcount, buildMarketTable, buildMonthlyKpi, buildMrrByMarket, buildMrrMovements, buildNps, buildPipeline } from './kpis/series'
// Tipos.
import type { KpiId, KpiSummary } from './types'
// Datos del servidor.
import { useDashboardData } from './useDashboardData'
// Filtros en la dirección.
import { useDashboardFilters } from './useDashboardFilters'

// AG Grid pesa bastante: se descarga solo cuando se va a mostrar, en un archivo aparte.
const MarketsGrid = lazy(() => import('./MarketsGrid'))

// Colores del embudo: rampa ordinal de un solo tono, más oscuro cuanto más avanzada la etapa.
const PIPELINE_COLORS = ['var(--ordinal-1)', 'var(--ordinal-2)', 'var(--ordinal-3)', 'var(--ordinal-4)']

// Página del tablero: filtros, alertas, tarjetas, gráficos y tabla.
export function DashboardPage() {
  // Filtros, escenario de simulación y función para cambiarlos.
  const { filters, simulation, updateFilters } = useDashboardFilters()
  // Datos del servidor simulado.
  const { data, isPending, isError, error, refetch, isFetching, isPlaceholderData } = useDashboardData(simulation)
  // ¿Llegó una respuesta sin filas?
  const isEmpty = data !== undefined && data.markets.length === 0

  // Todo lo que se dibuja se deriva de los datos y los filtros; useMemo evita recalcular en renders que no los cambian.
  const view = useMemo(() => {
    // Sin datos no hay nada que calcular.
    if (!data || data.markets.length === 0) return null
    // Resúmenes de todas las tarjetas.
    const summaries = buildKpiSummaries(data, filters)
    // Paquete con cada serie que usa la página.
    return {
      // Tarjetas.
      summaries,
      // MRR por mercado.
      mrrByMarket: buildMrrByMarket(data, filters),
      // Puente del MRR.
      movements: buildMrrMovements(data, filters),
      // Caja.
      cash: buildMonthlyKpi(data, filters, 'cash'),
      // Burn.
      burn: buildMonthlyKpi(data, filters, 'netBurn'),
      // LTV/CAC.
      ltvCac: buildMonthlyKpi(data, filters, 'ltvCac'),
      // Churn.
      churn: buildMonthlyKpi(data, filters, 'churn'),
      // SLA.
      sla: buildMonthlyKpi(data, filters, 'sla'),
      // NPS.
      nps: buildNps(data, filters),
      // Pipeline.
      pipeline: buildPipeline(data, filters).map((row, index) => ({ name: row.stage, value: row.value, color: PIPELINE_COLORS[index] })),
      // Personas por área.
      headcount: buildHeadcount(data, filters).map((row) => ({ name: row.area, value: row.value })),
      // Cohortes.
      cohorts: buildCohorts(data, filters),
      // Tabla por mercado.
      marketTable: buildMarketTable(data, filters),
    // Cierre del paquete.
    }
  // Se recalcula solo si cambian los datos o algún filtro.
  }, [data, filters])

  // Texto del período de comparación.
  const comparisonLabel = `${filters.months} meses anteriores`

  // Dibuja las tarjetas de una sección.
  function renderCards(section: KpiSection, summaries: KpiSummary[]) {
    // Solo las tarjetas de esa sección.
    return summaries.filter((summary) => getDefinition(summary.id).section === section).map((summary) => (
      // El ARR es la cifra principal y va más grande.
      <KpiCard key={summary.id} summary={summary} comparisonLabel={comparisonLabel} market={filters.market} hero={summary.id === 'arr'} />
    // Cierre del map.
    ))
  // Cierre de renderCards.
  }

  // Busca el resumen de un KPI concreto.
  function summaryOf(id: KpiId): KpiSummary | undefined {
    // find sobre la lista ya calculada.
    return view?.summaries.find((summary) => summary.id === id)
  // Cierre de summaryOf.
  }

  // Marcado.
  return (
    // Contenedor de la página.
    <div className="dashboard">
      {/* Filtros arriba de todo. */}
      <DashboardFilters filters={filters} onChange={updateFilters} lastClosedMonth={data?.lastClosedMonth ?? null} isRefreshing={isFetching && !isPending} />
      {/* Primera carga: aún no hay nada que mostrar. */}
      {isPending && <StateMessage kind="loading" title="Cargando métricas…">Calculando los indicadores del período.</StateMessage>}
      {/* Error sin datos previos. */}
      {isError && !data && (
        // Mensaje con botón de reintento.
        <StateMessage kind="error" title="No se pudieron cargar las métricas" action={<button type="button" className="primary-button" onClick={() => refetch()}>Reintentar</button>}>
          {/* Detalle del error. */}
          {error.message}
        {/* Cierre del mensaje. */}
        </StateMessage>
      // Cierre de la condición.
      )}
      {/* Respuesta sin filas. */}
      {isEmpty && <StateMessage kind="empty" title="Todavía no hay datos">Cuando se cierre el primer mes aparecerán aquí los indicadores.</StateMessage>}
      {/* Tablero con datos; mientras llegan datos nuevos se atenúa en lugar de desaparecer. */}
      {view && (
        // Contenedor atenuable.
        <div className={isPlaceholderData ? 'dashboard__content is-stale' : 'dashboard__content'}>
          {/* Alertas. */}
          <AlertsPanel summaries={view.summaries} />

          {/* Sección de finanzas. */}
          <section className="dashboard-section" aria-labelledby="seccion-finanzas">
            {/* Título. */}
            <h2 id="seccion-finanzas">{SECTION_TITLES.finanzas}</h2>
            {/* Tarjetas. */}
            <div className="kpi-grid">{renderCards('finanzas', view.summaries)}</div>
            {/* Gráficos. */}
            <div className="chart-grid">
              {/* MRR por mercado. */}
              <MrrByMarketChart rows={view.mrrByMarket} />
              {/* Movimientos del MRR. */}
              <MrrMovementsChart rows={view.movements} />
              {/* Caja con la ronda marcada si cae en el período. */}
              <MonthlyLineChart title="Caja disponible" subtitle="Toda la empresa · al cierre de cada mes" seriesName="Caja" rows={view.cash} formatValue={formatCurrency} formatAxis={formatCompactCurrency} marker={view.cash.some((row) => row.month === '2025-03') ? { month: '2025-03', label: 'Serie A' } : undefined} />
              {/* Burn con su tope. */}
              <BurnChart rows={view.burn} target={getDefinition('netBurn').target ?? 0} />
            {/* Cierre de los gráficos. */}
            </div>
          {/* Cierre de la sección. */}
          </section>

          {/* Sección de crecimiento y clientes. */}
          <section className="dashboard-section" aria-labelledby="seccion-crecimiento">
            {/* Título. */}
            <h2 id="seccion-crecimiento">{SECTION_TITLES.crecimiento}</h2>
            {/* Tarjetas. */}
            <div className="kpi-grid">{renderCards('crecimiento', view.summaries)}</div>
            {/* Gráficos. */}
            <div className="chart-grid">
              {/* Embudo comercial. */}
              <HorizontalBarChart title="Pipeline abierto por etapa" subtitle={`MRR potencial al cierre · cobertura ${summaryOf('pipelineCoverage')?.value != null ? `${formatDecimal(summaryOf('pipelineCoverage')?.value ?? 0)}×` : '—'} de la meta trimestral`} rows={view.pipeline} valueLabel="MRR potencial" formatValue={formatCompactCurrency} />
              {/* Economía unitaria. */}
              <MonthlyLineChart title="LTV / CAC" subtitle="Veces que un cliente devuelve lo que costó conseguirlo" seriesName="LTV / CAC" rows={view.ltvCac} formatValue={(value) => `${formatDecimal(value)}×`} target={{ value: 3, label: 'Meta 3×' }} />
              {/* Churn. */}
              <MonthlyLineChart title="Churn mensual de clientes" subtitle="Porcentaje de clientes que cancelan cada mes" seriesName="Churn" rows={view.churn} formatValue={formatPercent} target={{ value: 0.025, label: 'Meta 2,5 %' }} />
              {/* NPS. */}
              <NpsChart rows={view.nps} />
              {/* Cohortes. */}
              <CohortHeatmap rows={view.cohorts} />
            {/* Cierre de los gráficos. */}
            </div>
            {/* Tabla comparativa por mercado. */}
            <section className="chart-card" aria-labelledby="tabla-mercados">
              {/* Cabecera. */}
              <header className="chart-card__header">
                {/* Textos. */}
                <div>
                  {/* Título. */}
                  <h3 id="tabla-mercados">Comparativa por mercado</h3>
                  {/* Subtítulo. */}
                  <p className="chart-card__subtitle">Mismo período para todos los mercados · pulsa un encabezado para ordenar · en rojo, fuera de meta; en ámbar, cerca</p>
                {/* Cierre de los textos. */}
                </div>
              {/* Cierre de la cabecera. */}
              </header>
              {/* Mientras se descarga AG Grid se muestra un aviso. */}
              <Suspense fallback={<StateMessage kind="loading" title="Cargando tabla…" />}>
                {/* La tabla. */}
                <MarketsGrid rows={view.marketTable} />
              {/* Cierre de Suspense. */}
              </Suspense>
            {/* Cierre de la tabla. */}
            </section>
          {/* Cierre de la sección. */}
          </section>

          {/* Sección de personas y operación. */}
          <section className="dashboard-section" aria-labelledby="seccion-personas">
            {/* Título. */}
            <h2 id="seccion-personas">{SECTION_TITLES.personas}</h2>
            {/* Tarjetas. */}
            <div className="kpi-grid">{renderCards('personas', view.summaries)}</div>
            {/* Gráficos. */}
            <div className="chart-grid">
              {/* Personas por área. */}
              <HorizontalBarChart title="Personas por área" subtitle="Toda la empresa · al cierre del período" rows={view.headcount} valueLabel="Personas" formatValue={formatInteger} />
              {/* SLA. */}
              <MonthlyLineChart title="Tickets dentro del SLA" subtitle="Porcentaje resuelto en el plazo comprometido" seriesName="SLA" rows={view.sla} formatValue={formatPercent} target={{ value: 0.95, label: 'Meta 95 %' }} />
            {/* Cierre de los gráficos. */}
            </div>
          {/* Cierre de la sección. */}
          </section>
        {/* Cierre del contenido. */}
        </div>
      // Cierre de la condición.
      )}
    {/* Cierre de la página. */}
    </div>
  // Cierre del JSX.
  )
// Cierre de DashboardPage.
}
