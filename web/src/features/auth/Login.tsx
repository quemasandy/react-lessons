import { useState } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { useQueryClient, useMutation } from '@tanstack/react-query'
import { api, sessionQuery } from '@/lib/api'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Issue } from '@/components/ui/feedback'
import { authSchema, demoAccounts, type Credentials, type User } from './model'

export default function Login() {
  const [register, setRegister] = useState(false)
  const [message, setMessage] = useState('')
  const client = useQueryClient()
  const navigate = useNavigate()
  const login = useMutation({
    mutationFn: (credentials: Credentials) => api<User>('session', 'POST', credentials),
    onSuccess: async (user) => {
      // La guarda lee la caché durante la navegación. Publicar primero el usuario
      // evita redirigir de nuevo al login con la sesión anterior.
      await client.cancelQueries({ queryKey: sessionQuery.queryKey })
      client.setQueryData(sessionQuery.queryKey, user)
      await navigate({ to: user.role === 'admin' ? '/admin' : '/account', replace: true })
    },
  })
  return (
    <section className="wrap page auth">
      <div className="eyebrow">My account</div>
      <h1>{register ? 'Create account' : 'Sign in'}</h1>
      <p>Passwordless demo. Use a fictional email. Any visitor can sign in as any local user.</p>
      <form
        className="stack my-7"
        onSubmit={(event) => {
          event.preventDefault()
          const parsed = authSchema.safeParse({
            mode: register ? 'register' : 'login',
            ...Object.fromEntries(new FormData(event.currentTarget)),
          })
          if (!parsed.success) {
            setMessage(parsed.error.issues[0].message)
            return
          }
          setMessage('')
          login.mutate(parsed.data)
        }}
      >
        {register && (
          <label>
            Full name
            <Input required name="name" maxLength={70} />
          </label>
        )}
        <label>
          Email address
          <Input required type="email" name="email" placeholder="name@example.test" />
        </label>
        {message && (
          <span className="issue" role="alert">
            {message}
          </span>
        )}
        <Issue error={login.error} />
        <Button type="submit" disabled={login.isPending}>
          {register ? 'Register' : 'Sign in'}
        </Button>
        <button
          className="underline"
          type="button"
          disabled={login.isPending}
          onClick={() => {
            setMessage('')
            login.reset()
            setRegister(!register)
          }}
        >
          {register ? 'Already registered? Sign in' : 'Create account'}
        </button>
      </form>
      <div className="panel stack">
        <strong>Try a demo account</strong>
        {demoAccounts.map((user) => (
          <Button
            key={user.email}
            variant="outline"
            disabled={login.isPending}
            onClick={() => login.mutate({ mode: 'login', email: user.email })}
          >
            Continue as {user.role}
          </Button>
        ))}
      </div>
    </section>
  )
}
