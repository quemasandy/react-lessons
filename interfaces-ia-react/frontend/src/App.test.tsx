import { act, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import App from './App'
import { FakeEventSource } from './test/fake-event-source'

const skills = [
  { name: 'afinar-pedido', description: 'Convierte un pedido vago en un encargo claro.' },
  { name: 'explicalo-simple', description: 'Explica en lenguaje llano.' },
]

// fetch falso que responde como el backend según la ruta y el método.
function mockBackend() {
  const fetchMock = vi.fn(async (url: string, init?: RequestInit) => {
    const method = init?.method ?? 'GET'
    if (url === '/api/skills') return Response.json(skills)
    if (url === '/api/runs' && method === 'POST') {
      const body = JSON.parse(init?.body as string)
      return Response.json(
        { id: 'run-1', skill: body.skill, provider: 'nvidia-nim', model: 'nvidia/modelo' },
        { status: 201 },
      )
    }
    if (url === '/api/runs/run-1' && method === 'DELETE') return new Response(null, { status: 204 })
    return new Response('no encontrado', { status: 404 })
  })
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

// Elige una skill, escribe un encargo y pulsa Lanzar.
async function launch(skill = 'afinar-pedido', input = 'arregla el checkout') {
  const user = userEvent.setup()
  await user.selectOptions(await screen.findByLabelText('Skill'), skill)
  await user.type(screen.getByLabelText('Tu encargo'), input)
  await user.click(screen.getByRole('button', { name: 'Lanzar' }))
  await waitFor(() => expect(FakeEventSource.instances.length).toBeGreaterThan(0))
  return { user, source: FakeEventSource.last() }
}

describe('App', () => {
  beforeEach(() => {
    FakeEventSource.instances = []
    vi.stubGlobal('EventSource', FakeEventSource)
  })
  afterEach(() => vi.unstubAllGlobals())

  it('muestra el catálogo con la descripción de la skill elegida', async () => {
    mockBackend()
    render(<App />)
    expect(await screen.findByText('Convierte un pedido vago en un encargo claro.')).toBeInTheDocument()
    await userEvent.setup().selectOptions(screen.getByLabelText('Skill'), 'explicalo-simple')
    expect(screen.getByText('Explica en lenguaje llano.')).toBeInTheDocument()
  })

  it('lanza la skill y muestra la respuesta a medida que llega', async () => {
    const fetchMock = mockBackend()
    render(<App />)
    const { source } = await launch()

    // Se pidió la corrida correcta y se abrió su stream.
    const post = fetchMock.mock.calls.find(([url, init]) => url === '/api/runs' && init?.method === 'POST')
    expect(JSON.parse(post?.[1]?.body as string)).toEqual({ skill: 'afinar-pedido', input: 'arregla el checkout' })
    expect(source.url).toBe('/api/runs/run-1/stream')

    act(() => source.emit('start', { runId: 'run-1', skill: 'afinar-pedido', provider: 'nvidia-nim', model: 'nvidia/modelo' }))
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
      }),
    )
    expect(screen.getByText('Terminado')).toBeInTheDocument()
    expect(screen.getByText(/2\.3 s · 52 tokens/)).toBeInTheDocument()
    // Al terminar se cierra el stream para que EventSource no reconecte.
    expect(source.closed).toBe(true)
    // Se puede lanzar de nuevo.
    expect(screen.getByRole('button', { name: 'Lanzar' })).toBeEnabled()
  })

  it('muestra el error que manda el backend', async () => {
    mockBackend()
    render(<App />)
    const { source } = await launch()
    act(() => source.emit('run-error', { message: 'NVIDIA respondió que se superó el límite de peticiones.' }))
    expect(screen.getByRole('alert')).toHaveTextContent('límite de peticiones')
    expect(screen.getByText('Falló')).toBeInTheDocument()
  })

  it('avisa si se pierde la conexión', async () => {
    mockBackend()
    render(<App />)
    const { source } = await launch()
    act(() => source.fail())
    expect(screen.getByRole('alert')).toHaveTextContent('Se perdió la conexión con el backend.')
  })

  it('detiene la corrida con el botón Detener', async () => {
    const fetchMock = mockBackend()
    render(<App />)
    const { user, source } = await launch()
    act(() => source.emit('start', { runId: 'run-1', skill: 'afinar-pedido', provider: 'nvidia-nim', model: 'm' }))
    await user.click(screen.getByRole('button', { name: 'Detener' }))
    expect(fetchMock).toHaveBeenCalledWith('/api/runs/run-1', { method: 'DELETE' })
    act(() => source.emit('done', { reason: 'cancelled', durationMs: 500, usage: null }))
    expect(screen.getByText('Detenido')).toBeInTheDocument()
  })

  it('avisa cuando responde el proveedor de prueba', async () => {
    mockBackend()
    render(<App />)
    const { source } = await launch()
    act(() => source.emit('start', { runId: 'run-1', skill: 'afinar-pedido', provider: 'fake', model: 'respuesta-de-prueba' }))
    expect(screen.getByText(/Respuesta de prueba/)).toBeInTheDocument()
  })

  it('no deja lanzar sin encargo', async () => {
    mockBackend()
    render(<App />)
    await screen.findByLabelText('Skill')
    expect(screen.getByRole('button', { name: 'Lanzar' })).toBeDisabled()
  })
})
