// Registro de módulos y tema de AG Grid (versión gratuita Community).
import { AllCommunityModule, ModuleRegistry, themeQuartz, type CellClassParams, type ColDef, type ValueFormatterParams } from 'ag-grid-community'
// Componente de React de AG Grid.
import { AgGridReact } from 'ag-grid-react'
// Hook para no recrear las columnas en cada render.
import { useMemo } from 'react'
// Formato de dinero.
import { formatCurrency } from '../../shared/format'
// Cálculo de situación frente a la meta.
import { getStatus } from './kpis/calculations'
// Formato de valores.
import { formatKpiValue } from './kpis/formatKpi'
// Tipo de cada fila.
import type { MarketTableRow } from './kpis/series'
// Tipos.
import { MARKET_OPTIONS, type KpiId } from './types'

// AG Grid necesita registrar sus módulos una vez antes de usarse.
ModuleRegistry.registerModules([AllCommunityModule])

// Tema Quartz con los colores del tablero, que cambian solos en modo oscuro gracias a las variables CSS.
const gridTheme = themeQuartz.withParams({
  // Fondo de las celdas.
  backgroundColor: 'var(--surface)',
  // Color del texto.
  foregroundColor: 'var(--text-primary)',
  // Fondo del encabezado.
  headerBackgroundColor: 'var(--surface-raised)',
  // Bordes.
  borderColor: 'var(--grid)',
  // Acento de selección y foco.
  accentColor: 'var(--accent)',
  // Misma tipografía que el resto.
  fontFamily: 'inherit',
  // Tamaño de letra.
  fontSize: 13,
// Cierre de los parámetros.
})

// Columnas numéricas que comparten formato y color por meta.
const KPI_COLUMNS: { field: keyof MarketTableRow & KpiId; headerName: string }[] = [
  // Crecimiento.
  { field: 'mrrGrowth', headerName: 'Crecimiento mensual' },
  // Meta comercial.
  { field: 'newMrrAttainment', headerName: 'Meta MRR nuevo' },
  // Churn.
  { field: 'churn', headerName: 'Churn' },
  // NRR.
  { field: 'nrr', headerName: 'NRR' },
  // NPS.
  { field: 'nps', headerName: 'NPS' },
  // CAC.
  { field: 'cac', headerName: 'CAC' },
  // LTV/CAC.
  { field: 'ltvCac', headerName: 'LTV / CAC' },
  // SLA.
  { field: 'sla', headerName: 'SLA' },
// Cierre de la lista.
]

// Tabla comparativa por mercado: ordenable y con color según la meta.
export default function MarketsGrid({ rows }: { rows: MarketTableRow[] }) {
  // Definición de columnas; useMemo evita que AG Grid las procese otra vez en cada render.
  const columnDefs = useMemo<ColDef<MarketTableRow>[]>(() => [
    // Mercado, fijo a la izquierda.
    { field: 'market', headerName: 'Mercado', pinned: 'left', minWidth: 120, valueFormatter: (params: ValueFormatterParams<MarketTableRow>) => MARKET_OPTIONS.find((option) => option.value === params.value)?.label ?? String(params.value) },
    // MRR con formato de dinero.
    { field: 'mrr', headerName: 'MRR', type: 'numericColumn', sort: 'desc', valueFormatter: (params: ValueFormatterParams<MarketTableRow>) => (typeof params.value === 'number' ? formatCurrency(params.value) : '—') },
    // Columnas de KPI con su meta.
    ...KPI_COLUMNS.map(({ field, headerName }): ColDef<MarketTableRow> => ({
      // Campo de la fila.
      field,
      // Encabezado.
      headerName,
      // Alinea a la derecha.
      type: 'numericColumn',
      // Texto con el formato del KPI.
      valueFormatter: (params: ValueFormatterParams<MarketTableRow>) => formatKpiValue(field, params.value ?? null),
      // Clase según la situación; el texto del valor sigue visible, el color solo ayuda.
      cellClassRules: {
        // Fuera de meta.
        'grid-cell--fuera': (params: CellClassParams<MarketTableRow>) => getStatus(field, params.value ?? null) === 'fuera',
        // Cerca de la meta.
        'grid-cell--riesgo': (params: CellClassParams<MarketTableRow>) => getStatus(field, params.value ?? null) === 'riesgo',
      // Cierre de las reglas.
      },
    // Cierre de cada columna.
    })),
  // Sin dependencias: las columnas no cambian.
  ], [])
  // Opciones comunes a todas las columnas.
  const defaultColDef = useMemo<ColDef<MarketTableRow>>(() => ({ sortable: true, resizable: true, flex: 1, minWidth: 110 }), [])
  // Marcado.
  return (
    // AG Grid necesita un contenedor con alto; `autoHeight` lo ajusta a las filas.
    <div className="markets-grid">
      {/* La tabla. */}
      <AgGridReact<MarketTableRow> rowData={rows} columnDefs={columnDefs} defaultColDef={defaultColDef} theme={gridTheme} domLayout="autoHeight" overlayNoRowsTemplate="Sin mercados con datos en este período" />
    {/* Cierre del contenedor. */}
    </div>
  // Cierre del JSX.
  )
// Cierre de MarketsGrid.
}
