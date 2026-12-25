// Hook de lectura de TanStack Query y ayudante para conservar los datos anteriores mientras se recarga.
import { keepPreviousData, useQuery } from '@tanstack/react-query'
// API simulada y su escenario.
import { fetchDashboardData, type SimulationMode } from '../../data/mockApi'

// Pide los datos del tablero; la clave incluye el escenario para que cada uno tenga su caché.
export function useDashboardData(simulation: SimulationMode) {
  // useQuery maneja carga, error, reintento y caché.
  return useQuery({
    // Clave de caché.
    queryKey: ['dashboard', simulation],
    // Función que trae los datos.
    queryFn: () => fetchDashboardData(simulation),
    // Al cambiar de escenario se sigue viendo lo anterior en lugar de un parpadeo en blanco.
    placeholderData: keepPreviousData,
  // Cierre de las opciones.
  })
// Cierre de useDashboardData.
}
