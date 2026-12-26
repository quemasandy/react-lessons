import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router'
import { fetchUsage } from '../api/client'
import { formatTokens } from '../lib/format'

// Aviso del tope diario de tokens, arriba del formulario para lanzar.
// Solo aparece cuando falta poco o ya se alcanzó: el resto del tiempo no estorba.
export function UsageBanner() {
  const { data } = useQuery({ queryKey: ['usage'], queryFn: ({ signal }) => fetchUsage(signal) })
  if (!data || data.budgetState === 'ok') return null

  const over = data.budgetState === 'over'
  return (
    <p className={over ? 'error banner' : 'notice banner'} role={over ? 'alert' : 'status'}>
      {over
        ? `Se alcanzó el tope diario de ${formatTokens(data.dailyTokenBudget)} tokens: no se pueden lanzar más corridas hoy.`
        : `Quedan ${formatTokens(data.remainingTokens)} de ${formatTokens(data.dailyTokenBudget)} tokens del tope diario.`}{' '}
      <Link to="/costo">Ver costo</Link>
    </p>
  )
}
