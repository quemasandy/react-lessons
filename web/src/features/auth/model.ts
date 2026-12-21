import { z } from 'zod'

export const emailSchema = z.email('Enter a valid email address.').toLowerCase()
export const nameSchema = z.string().trim().min(2, 'Enter at least two characters.').max(70)
export const authSchema = z.discriminatedUnion('mode', [
  z.object({ mode: z.literal('login'), email: emailSchema }),
  z.object({ mode: z.literal('register'), email: emailSchema, name: nameSchema }),
])
export type Credentials = z.infer<typeof authSchema>
export type User = { email: string; name: string; role: 'customer' | 'admin' }
export const demoAccounts: User[] = [
  { email: 'customer@example.test', name: 'Alex Vega', role: 'customer' },
  { email: 'admin@example.test', name: 'Sam Ortiz', role: 'admin' },
]
