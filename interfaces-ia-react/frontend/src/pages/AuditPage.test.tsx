import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { AuditLog } from '../api/types'
import { mockBackend } from '../test/backend'
import { renderApp } from '../test/render'

const log: AuditLog = {
  id: '0-decisions.tsv',
  project: 'mi-proyecto',
  file: 'decisions.tsv',
  rows: 2,
  missingEvidence: 1,
  lastTs: '2026-12-20T11:15:00Z',
  entries: [
    {
      ts: '2026-12-20T09:02:00Z',
      phase: 'frame',
      decision: 'contó los componentes',
      why: 'saber el tamaño',
      evidence: 'commit 3a9f1c2',
      result: 'listo',
      missingEvidence: false,
    },
    {
      ts: '2026-12-20T11:15:00Z',
      phase: 'checkout',
      decision: 'aprobó el arreglo del checkout',
      why: 'la prueba pasa',
      evidence: '',
      result: 'tests green',
      missingEvidence: true,
    },
  ],
}

describe('Bitácora', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('muestra las decisiones y marca la que no tiene evidencia', async () => {
    mockBackend({ audit: [log] })
    renderApp('/bitacora')
    expect(await screen.findByText('contó los componentes')).toBeInTheDocument()
    expect(screen.getByText('aprobó el arreglo del checkout')).toBeInTheDocument()
    expect(screen.getAllByText('Sin evidencia')).toHaveLength(1)
    expect(screen.getByRole('option', { name: /mi-proyecto \/ decisions.tsv \(2 filas, 1 sin evidencia\)/ })).toBeInTheDocument()
  })

  it('filtra solo las decisiones sin evidencia', async () => {
    mockBackend({ audit: [log] })
    renderApp('/bitacora')
    await screen.findByText('contó los componentes')
    await userEvent.setup().click(screen.getByLabelText('Mostrar solo las decisiones sin evidencia'))
    expect(screen.queryByText('contó los componentes')).not.toBeInTheDocument()
    expect(screen.getByText('aprobó el arreglo del checkout')).toBeInTheDocument()
  })

  it('explica cómo agregar bitácoras si no hay ninguna', async () => {
    mockBackend()
    renderApp('/bitacora')
    expect(await screen.findByText(/PSTACK_AUDIT_DIRS/)).toBeInTheDocument()
  })
})
