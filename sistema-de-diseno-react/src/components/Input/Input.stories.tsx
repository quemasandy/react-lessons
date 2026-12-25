// Tipos de CSF.
import type { Meta, StoryObj } from '@storybook/react-vite'
// Componente.
import { Input } from './Input'

// Metadatos.
const meta = {
  // Ruta en el menú.
  title: 'Componentes/Input',
  // Componente.
  component: Input,
  // Un Input suelto necesita nombre accesible: en producto se usa dentro de Field.
  args: { 'aria-label': 'Correo', placeholder: 'tu@correo.com' },
// Cierre de meta.
} satisfies Meta<typeof Input>

// Exporta los metadatos.
export default meta
// Tipo de historia.
type Story = StoryObj<typeof meta>

// Por defecto.
export const PorDefecto: Story = {}
// Con valor inicial (no controlado).
export const ConValor: Story = { args: { defaultValue: 'andy@ejemplo.com' } }
// Inválido: el borde cambia por aria-invalid.
export const Invalido: Story = { name: 'Inválido', args: { 'aria-invalid': true, defaultValue: 'correo-sin-arroba' } }
// Deshabilitado.
export const Deshabilitado: Story = { args: { disabled: true } }
