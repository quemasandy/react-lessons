// Hook de React Router que lee y escribe la cadena de consulta (?periodo=…&mercado=…).
import { useSearchParams } from 'react-router'
// useMemo mantiene el mismo objeto de filtros mientras no cambien sus valores.
import { useMemo } from 'react'
// Escenario de simulación de la API.
import type { SimulationMode } from '../../data/mockApi'
// Tipos y opciones de los filtros.
import { MARKET_OPTIONS, PERIOD_OPTIONS, type DashboardFilters, type MarketFilter, type PeriodMonths } from './types'

// Período por defecto: el último semestre.
const DEFAULT_MONTHS: PeriodMonths = 6

// Convierte el texto de la dirección en un período válido o usa el de por defecto.
function parseMonths(raw: string | null): PeriodMonths {
  // Pasa el texto a número.
  const value = Number(raw)
  // Solo acepta los valores de la lista; así un enlace manipulado no rompe la pantalla.
  return PERIOD_OPTIONS.find((option) => option === value) ?? DEFAULT_MONTHS
// Cierre de parseMonths.
}

// Convierte el texto de la dirección en un mercado válido o «TODOS».
function parseMarket(raw: string | null): MarketFilter {
  // Busca la opción con ese valor.
  return MARKET_OPTIONS.find((option) => option.value === raw)?.value ?? 'TODOS'
// Cierre de parseMarket.
}

// Convierte el texto de la dirección en un escenario de simulación.
function parseSimulation(raw: string | null): SimulationMode {
  // Solo tres valores especiales; cualquier otro es el modo normal.
  return raw === 'lento' || raw === 'error' || raw === 'vacio' ? raw : 'normal'
// Cierre de parseSimulation.
}

// Filtros guardados en la dirección: se pueden compartir, recargar y usar con el botón Atrás.
export function useDashboardFilters() {
  // Parámetros actuales y función para cambiarlos.
  const [searchParams, setSearchParams] = useSearchParams()
  // Período leído de la dirección.
  const months = parseMonths(searchParams.get('periodo'))
  // Mercado leído de la dirección.
  const market = parseMarket(searchParams.get('mercado'))
  // Filtros ya validados; se derivan de la dirección, no se copian a un estado aparte.
  const filters = useMemo<DashboardFilters>(() => ({ months, market }), [months, market])
  // Escenario de la API simulada.
  const simulation = parseSimulation(searchParams.get('simular'))

  // Cambia uno o varios filtros y conserva el resto de parámetros.
  function updateFilters(changes: Partial<DashboardFilters>) {
    // Función que recibe los parámetros anteriores y devuelve los nuevos.
    setSearchParams((previous) => {
      // Copia para no modificar el objeto original.
      const next = new URLSearchParams(previous)
      // Escribe el período si cambió.
      if (changes.months !== undefined) next.set('periodo', String(changes.months))
      // Escribe el mercado; «TODOS» no se guarda para que la dirección quede limpia.
      if (changes.market !== undefined) {
        // Con todos los mercados se quita el parámetro.
        if (changes.market === 'TODOS') next.delete('mercado')
        // Con uno concreto se guarda su código.
        else next.set('mercado', changes.market)
      // Cierre del caso de mercado.
      }
      // Devuelve los parámetros nuevos.
      return next
    // `replace` evita llenar el historial con cada cambio de filtro.
    }, { replace: true })
  // Cierre de updateFilters.
  }

  // Lo que usa la página.
  return { filters, simulation, updateFilters }
// Cierre de useDashboardFilters.
}
