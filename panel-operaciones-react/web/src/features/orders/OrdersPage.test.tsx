// Funciones para consultar el DOM y esperar cambios asíncronos.
import { screen, waitFor, within } from '@testing-library/react'
// Simula clics y selección.
import userEvent from '@testing-library/user-event'
// API de pruebas de Vitest.
import { beforeEach, describe, expect, it, vi } from 'vitest'
// Ayudas de prueba: pedidos falsos y respuestas JSON.
import { jsonResponse, pageOf, sampleOrders } from '../../test/fixtures'
// Dibuja con una caché nueva.
import { renderWithClient } from '../../test/renderWithClient'
// Página que se prueba.
import { OrdersPage } from './OrdersPage'

// Sustituye la conexión WebSocket por un objeto falso: estas pruebas no abren sockets.
vi.mock('../../shared/socket', () => ({
  // Objeto con los mismos métodos que usa useOrdersRealtime.
  socket: { connected: false, on: vi.fn(), off: vi.fn(), connect: vi.fn(), disconnect: vi.fn() },
// Cierre del mock.
}))

// Respuestas que dará el fetch falso; cada prueba puede cambiarlas.
type Handler = (url: string, init?: RequestInit) => Promise<Response>

// Instala un fetch falso que decide la respuesta según la URL y el método.
function mockFetch(handler: Handler) {
  // `vi.fn` registra cada llamada para revisarla después.
  const fetchMock = vi.fn(handler)
  // Sustituye el fetch global; setup.ts lo restaura al terminar.
  vi.stubGlobal('fetch', fetchMock)
  // Devuelve el espía.
  return fetchMock
// Cierre de mockFetch.
}

// Pruebas de la página completa: filtros, caché, errores y mutación juntos.
describe('OrdersPage', () => {
  // Antes de cada prueba, una API falsa que responde bien.
  beforeEach(() => {
    // Lista y detalle con los pedidos de ejemplo.
    mockFetch(async (url) =>
      // Si la URL es de un detalle, responde ese pedido; si no, la página.
      url.startsWith('/api/orders/') ? jsonResponse(sampleOrders.find((o) => url.endsWith(o.id))) : jsonResponse(pageOf(sampleOrders)),
    // Cierre del mock.
    )
  // Cierre de beforeEach.
  });

  // Primero carga y luego muestra los pedidos.
  it('muestra la carga y después los pedidos', async () => {
    // Dibuja la página.
    renderWithClient(<OrdersPage />)
    // Al principio se ve el mensaje de carga.
    expect(screen.getByText('Cargando pedidos…')).toBeInTheDocument()
    // `findBy…` espera hasta que aparezca la fila.
    expect(await screen.findByRole('row', { name: /PED-1001/ })).toBeInTheDocument()
  // Cierre de la prueba.
  });

  // Si la API falla, se ve el error y se puede reintentar.
  it('muestra el error y reintenta', async () => {
    // Prepara el simulador.
    const user = userEvent.setup()
    // La primera llamada falla con 500 y las siguientes funcionan.
    const fetchMock = mockFetch(async () => jsonResponse(pageOf(sampleOrders)))
    // Cambia solo la primera respuesta.
    fetchMock.mockResolvedValueOnce(jsonResponse({ message: 'Base de datos caída' }, 500))
    // Dibuja la página.
    renderWithClient(<OrdersPage />)
    // Aparece el error con el mensaje de la API.
    expect(await screen.findByRole('alert')).toHaveTextContent('Base de datos caída')
    // Pulsa «Reintentar».
    await user.click(screen.getByRole('button', { name: 'Reintentar' }))
    // Ahora aparecen los pedidos.
    expect(await screen.findByRole('row', { name: /PED-1001/ })).toBeInTheDocument()
  // Cierre de la prueba.
  });

  // Elegir un estado lo envía a la API.
  it('envía el filtro de estado a la API', async () => {
    // Prepara el simulador.
    const user = userEvent.setup()
    // Dibuja la página.
    renderWithClient(<OrdersPage />)
    // Espera la primera carga.
    await screen.findByRole('row', { name: /PED-1001/ })
    // Elige «entregado» en el selector Estado.
    await user.selectOptions(screen.getByLabelText('Estado'), 'entregado')
    // Alguna llamada a fetch lleva el filtro en la URL.
    await waitFor(() => expect(vi.mocked(fetch)).toHaveBeenCalledWith(expect.stringContaining('status=entregado'), expect.anything()))
  // Cierre de la prueba.
  });

  // El cambio de estado se ve al instante y se deshace si la API lo rechaza.
  it('aplica el cambio optimista y lo deshace si la API responde 409', async () => {
    // Prepara el simulador.
    const user = userEvent.setup()
    // Promesa que la prueba resolverá a mano, para mirar la pantalla mientras la petición «viaja».
    let rejectPatch: (response: Response) => void = () => {}
    // La API falsa: el PATCH queda pendiente; el resto responde normal.
    mockFetch((url, init) => {
      // El PATCH espera a que la prueba decida.
      if (init?.method === 'PATCH') return new Promise((resolve) => { rejectPatch = resolve })
      // El detalle responde su pedido.
      if (url.startsWith('/api/orders/')) return Promise.resolve(jsonResponse(sampleOrders.find((o) => url.endsWith(o.id))))
      // La lista responde la página.
      return Promise.resolve(jsonResponse(pageOf(sampleOrders)))
    // Cierre del mock.
    })
    // Dibuja la página.
    renderWithClient(<OrdersPage />)
    // Abre el detalle del pedido entregado.
    await user.click(await screen.findByRole('button', { name: 'PED-1002' }))
    // Dentro del panel, pide pasarlo a pendiente.
    await user.click(within(screen.getByRole('complementary')).getByRole('button', { name: 'pendiente' }))
    // La fila de la tabla ya dice «pendiente» aunque la API no ha respondido.
    const row = () => within(screen.getByRole('table')).getByRole('row', { name: /PED-1002/ })
    // Comprobación del cambio optimista.
    await waitFor(() => expect(within(row()).getByText('pendiente')).toBeInTheDocument())
    // La API rechaza el cambio con 409.
    rejectPatch(jsonResponse({ message: 'El pedido PED-1002 ya está entregado y no se puede cambiar' }, 409))
    // El panel explica el rechazo.
    expect(await screen.findByText(/No se guardó: El pedido PED-1002 ya está entregado/)).toBeInTheDocument()
    // Y la fila vuelve a «entregado».
    expect(within(row()).getByText('entregado')).toBeInTheDocument()
  // Cierre de la prueba.
  });
  // Los filtros de la URL se aplican al abrir la página: se puede recargar o compartir el enlace.
  it('lee los filtros y el pedido abierto desde la URL', async () => {
    // Abre la página con estado, orden y pedido en la dirección.
    renderWithClient(<OrdersPage />, { url: '/?status=entregado&sortBy=total&sortDir=asc&selected=PED-1002' })
    // La petición lleva esos filtros.
    await waitFor(() => expect(vi.mocked(fetch)).toHaveBeenCalledWith(expect.stringContaining('status=entregado&sortBy=total&sortDir=asc'), expect.anything()))
    // El selector muestra el estado de la URL.
    expect(screen.getByLabelText('Estado')).toHaveValue('entregado')
    // El detalle del pedido de la URL está abierto.
    expect(await screen.findByRole('heading', { name: 'Pedido PED-1002' })).toBeInTheDocument()
  // Cierre de la prueba.
  });

  // Un valor inventado en la URL no rompe la pantalla: se usa el valor por defecto.
  it('ignora valores inválidos en la URL', async () => {
    // Estado y página que no existen.
    renderWithClient(<OrdersPage />, { url: '/?status=perdido&page=-3' })
    // Se pide la primera página sin filtro de estado.
    await waitFor(() => expect(vi.mocked(fetch)).toHaveBeenCalledWith(expect.stringContaining('sortBy=createdAt&sortDir=desc&page=1'), expect.anything()))
    // Ninguna petición lleva el estado inventado.
    expect(vi.mocked(fetch).mock.calls.some(([url]) => String(url).includes('perdido'))).toBe(false)
  // Cierre de la prueba.
  });

// Cierre del grupo.
});
