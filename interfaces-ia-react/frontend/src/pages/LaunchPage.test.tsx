import { act, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { emptyUsage, mockBackend } from '../test/backend'
import { FakeEventSource } from '../test/fake-event-source'
import { renderApp } from '../test/render'

// Elige una skill, escribe un encargo y pulsa Lanzar.
async function launch(skill = 'afinar-pedido', input = 'arregla el checkout') {
  const user = userEvent.setup()
  await user.selectOptions(await screen.findByLabelText('Skill'), skill)
  await user.type(screen.getByLabelText('Tu encargo'), input)
  await user.click(screen.getByRole('button', { name: 'Lanzar' }))
  await waitFor(() => expect(FakeEventSource.instances.length).toBeGreaterThan(0))
  return { user, source: FakeEventSource.last() }
}

const start = { runId: 'run-1', skill: 'afinar-pedido', provider: 'nvidia-nim', model: 'nvidia/modelo' }

describe('Lanzar', () => {
  beforeEach(() => {
    FakeEventSource.instances = []
    vi.stubGlobal('EventSource', FakeEventSource)
  })
  afterEach(() => vi.unstubAllGlobals())

  it('muestra el catálogo con la descripción de la skill elegida', async () => {
    mockBackend()
    renderApp()
    expect(await screen.findByText('Convierte un pedido vago en un encargo claro.')).toBeInTheDocument()
    await userEvent.setup().selectOptions(screen.getByLabelText('Skill'), 'explicalo-simple')
    expect(screen.getByText('Explica en lenguaje llano.')).toBeInTheDocument()
  })

  it('lanza la skill y muestra la respuesta a medida que llega', async () => {
    const { fetchMock } = mockBackend()
    renderApp()
    const { source } = await launch()

    // Se pidió la corrida correcta y se abrió su stream.
    const post = fetchMock.mock.calls.find(([url, init]) => url === '/api/runs' && init?.method === 'POST')
    expect(JSON.parse(post?.[1]?.body as string)).toEqual({ skill: 'afinar-pedido', input: 'arregla el checkout' })
    expect(source.url).toBe('/api/runs/run-1/stream')

    act(() => source.emit('start', start))
    expect(screen.getByText('Respondiendo…')).toBeInTheDocument()

    // El texto aparece por partes, no todo al final.
    act(() => source.emit('token', { text: 'Primero ' }))
    expect(screen.getByTestId('output-text')).toHaveTextContent('Primero')
    act(() => source.emit('token', { text: 'reproduce el bug.' }))
    expect(screen.getByTestId('output-text')).toHaveTextContent('Primero reproduce el bug.')

    act(() =>
      source.emit('done', {
        reason: 'completed',
        durationMs: 2300,
        usage: { promptTokens: 40, completionTokens: 12, totalTokens: 52 },
        usageEstimated: false,
        estimatedCostUsd: 0,
      }),
    )
    expect(screen.getByText('Terminado')).toBeInTheDocument()
    expect(screen.getByText(/2,3 s · 52 tokens \(40 de entrada, 12 de salida\) · costo estimado \$0/)).toBeInTheDocument()
    // Al terminar se cierra el stream para que EventSource no reconecte.
    expect(source.closed).toBe(true)
    // Ofrece verla en el historial y deja lanzar de nuevo.
    expect(screen.getByRole('link', { name: 'historial' })).toHaveAttribute('href', '/historial/run-1')
    expect(screen.getByRole('button', { name: 'Lanzar' })).toBeEnabled()
  })

  it('avisa cuando la respuesta se corta por el tope de tokens', async () => {
    mockBackend()
    renderApp()
    const { source } = await launch()
    act(() => source.emit('start', start))
    act(() =>
      source.emit('done', { reason: 'limit', durationMs: 900, usage: null, usageEstimated: true, estimatedCostUsd: null }),
    )
    expect(screen.getByText('Cortado por el tope')).toBeInTheDocument()
    expect(screen.getByText(/se cortó al llegar al tope de tokens/)).toBeInTheDocument()
  })

  it('muestra el error que manda el backend durante la corrida', async () => {
    mockBackend()
    renderApp()
    const { source } = await launch()
    act(() => source.emit('run-error', { message: 'NVIDIA respondió que se superó el límite de peticiones.' }))
    expect(screen.getByRole('alert')).toHaveTextContent('límite de peticiones')
    expect(screen.getByText('Falló')).toBeInTheDocument()
  })

  it('muestra el error del backend si no se pudo lanzar', async () => {
    mockBackend({ startError: { status: 429, message: 'Se alcanzó el tope diario de 1000 tokens.' } })
    renderApp()
    const user = userEvent.setup()
    await user.type(await screen.findByLabelText('Tu encargo'), 'hola')
    await user.click(screen.getByRole('button', { name: 'Lanzar' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('tope diario')
  })

  it('avisa si se pierde la conexión', async () => {
    mockBackend()
    renderApp()
    const { source } = await launch()
    act(() => source.fail())
    expect(screen.getByRole('alert')).toHaveTextContent('Se perdió la conexión con el backend.')
  })

  it('detiene la corrida con el botón Detener', async () => {
    const { fetchMock } = mockBackend()
    renderApp()
    const { user, source } = await launch()
    act(() => source.emit('start', start))
    await user.click(screen.getByRole('button', { name: 'Detener' }))
    expect(fetchMock).toHaveBeenCalledWith('/api/runs/run-1', { method: 'DELETE' })
    act(() =>
      source.emit('done', { reason: 'cancelled', durationMs: 500, usage: null, usageEstimated: true, estimatedCostUsd: null }),
    )
    expect(screen.getByText('Detenido')).toBeInTheDocument()
  })

  it('avisa cuando responde el proveedor de prueba', async () => {
    mockBackend()
    renderApp()
    const { source } = await launch()
    act(() => source.emit('start', { ...start, provider: 'fake', model: 'respuesta-de-prueba' }))
    expect(screen.getByText(/Respuesta de prueba/)).toBeInTheDocument()
  })

  it('no deja lanzar sin encargo', async () => {
    mockBackend()
    renderApp()
    await screen.findByLabelText('Skill')
    expect(screen.getByRole('button', { name: 'Lanzar' })).toBeDisabled()
  })

  it('avisa cuando falta poco para el tope diario', async () => {
    mockBackend({ usage: emptyUsage({ budgetState: 'near', remainingTokens: 120 }) })
    renderApp()
    expect(await screen.findByRole('status')).toHaveTextContent('Quedan 120 de 1000 tokens del tope diario.')
  })
})
