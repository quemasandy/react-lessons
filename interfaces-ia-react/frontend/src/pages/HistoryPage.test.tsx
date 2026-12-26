import { act, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { RunSummary } from '../api/types'
import { mockBackend, runDetail } from '../test/backend'
import { FakeEventSource } from '../test/fake-event-source'
import { renderApp } from '../test/render'

// Una fila del historial con los datos que se indiquen.
const summary = (id: string, overrides: Partial<RunSummary> = {}): RunSummary => ({
  id,
  skill: 'afinar-pedido',
  status: 'completed',
  inputPreview: `encargo ${id}`,
  model: 'nvidia/modelo',
  createdAt: '2026-12-26T10:00:00.000Z',
  durationMs: 2300,
  totalTokens: 52,
  estimatedCostUsd: 0,
  ...overrides,
})

describe('Historial', () => {
  beforeEach(() => {
    FakeEventSource.instances = []
    vi.stubGlobal('EventSource', FakeEventSource)
  })
  afterEach(() => vi.unstubAllGlobals())

  it('invita a lanzar la primera corrida si no hay ninguna', async () => {
    mockBackend()
    renderApp('/historial')
    expect(await screen.findByText(/Todavía no hay corridas/)).toBeInTheDocument()
  })

  it('lista las corridas con su estado y sus tokens', async () => {
    mockBackend({ runs: [summary('a'), summary('b', { status: 'failed', skill: 'explicalo-simple', totalTokens: 9 })] })
    renderApp('/historial')
    expect(await screen.findByText('2 corridas guardadas.')).toBeInTheDocument()
    const rows = screen.getAllByRole('row').slice(1)
    expect(within(rows[0]).getByText('encargo a')).toBeInTheDocument()
    expect(within(rows[1]).getByText('Falló')).toBeInTheDocument()
    expect(within(rows[1]).getByText('9')).toBeInTheDocument()
  })

  it('pagina de a 20 corridas', async () => {
    const runs = Array.from({ length: 25 }, (_, i) => summary(`r${i}`))
    mockBackend({ runs })
    renderApp('/historial')
    expect(await screen.findByText('encargo r0')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Anteriores' })).toBeDisabled()
    await userEvent.setup().click(screen.getByRole('button', { name: 'Siguientes' }))
    expect(await screen.findByText('encargo r20')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Siguientes' })).toBeDisabled()
  })

  it('abre el detalle con el encargo y la respuesta guardados', async () => {
    mockBackend({ runs: [summary('run-1')], details: { 'run-1': runDetail() } })
    renderApp('/historial')
    await userEvent.setup().click(await screen.findByRole('link', { name: /26\/12/ }))
    expect(await screen.findByText('arregla el checkout')).toBeInTheDocument()
    expect(screen.getByTestId('saved-output')).toHaveTextContent('Primero reproduce el bug.')
    expect(screen.getByText('52')).toBeInTheDocument()
  })

  it('vuelve a lanzar con la misma skill y el mismo encargo', async () => {
    mockBackend({ details: { 'run-1': runDetail({ skill: 'explicalo-simple', input: 'qué es SSE' }) } })
    renderApp('/historial/run-1')
    await userEvent.setup().click(await screen.findByRole('button', { name: 'Volver a lanzar' }))
    expect(await screen.findByLabelText('Tu encargo')).toHaveValue('qué es SSE')
    expect(screen.getByLabelText('Skill')).toHaveValue('explicalo-simple')
  })

  it('sigue en vivo una corrida que todavía responde', async () => {
    mockBackend({ details: { 'run-1': runDetail({ status: 'running', output: '' }) } })
    renderApp('/historial/run-1')
    await screen.findByText('En curso')
    const source = FakeEventSource.last()
    expect(source.url).toBe('/api/runs/run-1/stream')
    act(() => source.emit('token', { text: 'llegando' }))
    expect(screen.getByTestId('output-text')).toHaveTextContent('llegando')
  })

  it('avisa si la corrida no existe', async () => {
    mockBackend()
    renderApp('/historial/no-existe')
    expect(await screen.findByRole('alert')).toHaveTextContent('No existe esa corrida')
  })
})
