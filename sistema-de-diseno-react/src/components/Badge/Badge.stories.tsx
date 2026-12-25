// Tipos de CSF.
import type { Meta, StoryObj } from '@storybook/react-vite'
// Componente.
import { Badge } from './Badge'

// Metadatos.
const meta = {
  // Ruta en el menú.
  title: 'Componentes/Badge',
  // Componente.
  component: Badge,
  // Texto por defecto.
  args: { children: 'Pendiente' },
// Cierre de meta.
} satisfies Meta<typeof Badge>

// Exporta los metadatos.
export default meta
// Tipo de historia.
type Story = StoryObj<typeof meta>

// Neutro.
export const Neutral: Story = { args: { tone: 'neutral' } }
// Informativo.
export const Info: Story = { args: { tone: 'info', children: 'Nuevo' } }
// Éxito.
export const Success: Story = { args: { tone: 'success', children: 'Pagado' } }
// Aviso.
export const Warning: Story = { args: { tone: 'warning', children: 'Por vencer' } }
// Error.
export const Danger: Story = { args: { tone: 'danger', children: 'Rechazado' } }
