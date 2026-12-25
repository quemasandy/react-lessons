// Funciones para consultar el DOM y esperar cambios asíncronos.
import { screen, within } from '@testing-library/react'
// Simula interacción real del usuario.
import userEvent from '@testing-library/user-event'
// API de pruebas de Vitest.
import { beforeEach, describe, expect, it, vi } from 'vitest'
// Generador real de datos, para que la página calcule con datos completos.
import { generateMockData } from '../../data/generateMockData'
// Módulo de la API que se sustituye.
import { fetchDashboardData } from '../../data/mockApi'
// Dibuja con caché y router de prueba.
import { renderWithClient } from '../../test/renderWithClient'
// Página que se prueba.
import { DashboardPage } from './DashboardPage'

// Sustituye la API simulada por una función espía sin espera.
vi.mock('../../data/mockApi', () => ({ fetchDashboardData: vi.fn() }))

// Versión tipada del espía.
const fetchMock = vi.mocked(fetchDashboardData)

// Pruebas de la página.
describe('DashboardPage', () => {
  // Por defecto la API responde con los datos completos.
  beforeEach(() => {
    // Respuesta inmediata.
    fetchMock.mockResolvedValue(generateMockData())
  // Cierre de beforeEach.
  })

  // Carga y contenido.
  it('muestra la carga y después las tarjetas y gráficos', async () => {
    // Dibuja la página.
    renderWithClient(<DashboardPage />)
    // Primero, el mensaje de carga.
    expect(screen.getByText('Cargando métricas…')).toBeInTheDocument()
    // Luego la tarjeta principal.
    expect(await screen.findByRole('article', { name: 'ARR (ingreso recurrente anual)' })).toBeInTheDocument()
    // Las tres secciones.
    expect(screen.getByRole('heading', { name: 'Finanzas' })).toBeInTheDocument()
    // Segunda sección.
    expect(screen.getByRole('heading', { name: 'Crecimiento y clientes' })).toBeInTheDocument()
    // Tercera sección.
    expect(screen.getByRole('heading', { name: 'Personas y operación' })).toBeInTheDocument()
    // Un gráfico con su título.
    expect(screen.getByRole('region', { name: 'MRR por mercado' })).toBeInTheDocument()
    // Fecha de corte.
    expect(screen.getByText(/Datos cerrados hasta nov 2026/)).toBeInTheDocument()
    // La tabla de AG Grid se descarga aparte y luego muestra los mercados.
    expect(await within(screen.getByRole('region', { name: 'Comparativa por mercado' })).findByText('Ecuador')).toBeInTheDocument()
  // Cierre de la prueba.
  })

  // Tabla alternativa.
  it('alterna un gráfico por su tabla de datos', async () => {
    // Dibuja la página con 3 meses para que la tabla sea corta.
    renderWithClient(<DashboardPage />, { url: '/?periodo=3' })
    // Tarjeta del gráfico de burn.
    const card = await screen.findByRole('region', { name: 'Burn neto mensual' })
    // Pulsa «Ver tabla».
    await userEvent.click(within(card).getByRole('button', { name: 'Ver tabla' }))
    // Tres filas de datos más el encabezado.
    expect(within(card).getAllByRole('row')).toHaveLength(4)
    // El botón ahora vuelve al gráfico.
    expect(within(card).getByRole('button', { name: 'Ver gráfico' })).toHaveAttribute('aria-pressed', 'true')
  // Cierre de la prueba.
  })

  // Filtro de mercado.
  it('marca los KPI de empresa al elegir un mercado', async () => {
    // Dibuja la página.
    renderWithClient(<DashboardPage />)
    // Espera los datos.
    await screen.findByRole('article', { name: 'Caja disponible' })
    // Sin mercado elegido no hay avisos.
    expect(screen.queryByText('Toda la empresa')).not.toBeInTheDocument()
    // Elige Perú.
    await userEvent.selectOptions(screen.getByLabelText('Mercado'), 'PE')
    // Ahora la caja avisa que es de toda la empresa.
    expect(within(screen.getByRole('article', { name: 'Caja disponible' })).getByText('Toda la empresa')).toBeInTheDocument()
  // Cierre de la prueba.
  })

  // Error.
  it('muestra el error y permite reintentar', async () => {
    // La API falla.
    fetchMock.mockRejectedValue(new Error('El servidor de métricas no respondió (error simulado).'))
    // Dibuja la página.
    renderWithClient(<DashboardPage />)
    // Mensaje de error anunciado.
    expect(await screen.findByRole('alert')).toHaveTextContent('No se pudieron cargar las métricas')
    // La siguiente vez responde bien.
    fetchMock.mockResolvedValue(generateMockData())
    // Pulsa reintentar.
    await userEvent.click(screen.getByRole('button', { name: 'Reintentar' }))
    // Aparecen los datos.
    expect(await screen.findByRole('article', { name: 'Runway' })).toBeInTheDocument()
  // Cierre de la prueba.
  })

  // Vacío.
  it('muestra el estado vacío si la API no devuelve filas', async () => {
    // Respuesta sin filas.
    fetchMock.mockResolvedValue({ ...generateMockData(), markets: [], company: [], cohorts: [] })
    // Dibuja la página.
    renderWithClient(<DashboardPage />)
    // Mensaje de vacío.
    expect(await screen.findByText('Todavía no hay datos')).toBeInTheDocument()
  // Cierre de la prueba.
  })
// Cierre del grupo.
})
