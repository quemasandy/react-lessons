import { useActionState, useOptimistic } from 'react'

export default function Actions() {
  const [result, submit, pending] = useActionState(
    async (previous: { votes: number; message: string }, form: FormData) => {
      await new Promise((resolve) => setTimeout(resolve, 900))
      if (form.has('fail')) return { ...previous, message: 'Falló. Observa la reversión.' }
      return { votes: previous.votes + 1, message: 'Voto confirmado' }
    },
    { votes: 0, message: '' },
  )
  // La base viene del último resultado confirmado. React quita la capa
  // optimista al terminar la acción, también si la base no cambió.
  const [votes, addVote] = useOptimistic(result.votes, (current, delta: number) => current + delta)
  return (
    <form
      action={(form) => {
        addVote(1)
        submit(form)
      }}
      className="stack"
    >
      <h3>
        Alto Loja · {votes} {votes === 1 ? 'voto' : 'votos'}
      </h3>
      <label className="choice">
        <input name="fail" type="checkbox" />
        Simular rechazo
      </label>
      <button type="submit" disabled={pending}>
        Votar
      </button>
      <output>{pending ? 'Confirmando…' : result.message}</output>
    </form>
  )
}
