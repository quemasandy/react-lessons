// Tipos de CSF.
import type { Meta, StoryObj } from '@storybook/react-vite'
// Utilidades de prueba.
import { expect, screen, userEvent, within } from 'storybook/test'
// Hook y tipos.
import { useToast, type ToastOpciones } from './Toast'
// Botón.
import { Button } from '../Button/Button'

// Componente de demostración: un botón que lanza un aviso con las opciones de la historia.
function Demostracion(opciones: ToastOpciones) {
  // La función de avisos (el proveedor está en preview.tsx).
  const toast = useToast()
  // Botón que dispara el aviso.
  return <Button variant="secondary" onClick={() => toast(opciones)}>Mostrar aviso</Button>
// Cierre de Demostracion.
}

// Metadatos.
const meta = {
  // Ruta en el menú.
  title: 'Componentes/Toast',
  // Componente de demostración.
  component: Demostracion,
  // Opciones por defecto.
  args: { title: 'Cambios guardados', description: 'El pedido PED-1002 se actualizó.' },
// Cierre de meta.
} satisfies Meta<typeof Demostracion>

// Exporta los metadatos.
export default meta
// Tipo de historia.
type Story = StoryObj<typeof meta>

// Neutro; prueba que el aviso aparece.
export const Neutral: Story = {
  // Prueba.
  play: async ({ canvasElement }) => {
    // Consultas.
    const canvas = within(canvasElement)
    // Lanza el aviso.
    await userEvent.click(canvas.getByRole('button', { name: 'Mostrar aviso' }))
    // El título aparece en el documento (el aviso vive fuera de la historia).
    await expect(await screen.findByText('Cambios guardados')).toBeInTheDocument()
  // Cierre de play.
  },
// Cierre de Neutral.
}
// Éxito.
export const Success: Story = { args: { tone: 'success', title: 'Pago aprobado' } }
// Error.
export const Danger: Story = { args: { tone: 'danger', title: 'No se pudo cobrar', description: 'La tarjeta fue rechazada.' } }
