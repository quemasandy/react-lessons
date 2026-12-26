import { screen } from '@testing-library/react'
import { emptyUsage, mockBackend } from '../test/backend'
import { renderApp } from '../test/render'

describe('Costo', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('muestra lo usado hoy frente al tope y el gasto por skill', async () => {
    mockBackend({
      usage: emptyUsage({
        today: { runs: 3, totalTokens: 850, estimatedCostUsd: 0 },
        remainingTokens: 150,
        budgetState: 'near',
        bySkill: [{ skill: 'afinar-pedido', runs: 3, totalTokens: 850, estimatedCostUsd: 0 }],
      }),
    })
    renderApp('/costo')
    expect(await screen.findByRole('progressbar', { name: 'Tokens usados hoy' })).toHaveAttribute('aria-valuenow', '85')
    expect(screen.getByText(/850 de 1000 tokens \(85 %\)\. Falta poco para el tope\./)).toBeInTheDocument()
    expect(screen.getByRole('cell', { name: 'afinar-pedido' })).toBeInTheDocument()
    expect(screen.getByText(/plan gratuito de NVIDIA no cobra/)).toBeInTheDocument()
  })

  it('dice cuando se alcanzó el tope', async () => {
    mockBackend({
      usage: emptyUsage({ today: { runs: 5, totalTokens: 1200, estimatedCostUsd: 0 }, remainingTokens: 0, budgetState: 'over' }),
    })
    renderApp('/costo')
    expect(await screen.findByText(/no se pueden lanzar más corridas hoy/)).toBeInTheDocument()
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '100')
  })

  it('explica cómo poner un tope si no hay', async () => {
    mockBackend({ usage: emptyUsage({ dailyTokenBudget: 0, remainingTokens: null }) })
    renderApp('/costo')
    expect(await screen.findByText(/Sin tope diario/)).toBeInTheDocument()
  })
})
