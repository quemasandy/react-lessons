// Tipos de CSF.
import type { Meta, StoryObj } from '@storybook/react-vite'
// Utilidades de prueba.
import { expect, screen, userEvent, waitFor, within } from 'storybook/test'
// Piezas del diálogo.
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from './Dialog'
// Botón para disparadores y acciones.
import { Button } from '../Button/Button'

// Metadatos.
const meta = {
  // Ruta en el menú.
  title: 'Componentes/Dialog',
  // Componente raíz.
  component: Dialog,
// Cierre de meta.
} satisfies Meta<typeof Dialog>

// Exporta los metadatos.
export default meta
// Tipo de historia.
type Story = StoryObj<typeof meta>

// Confirmación destructiva; prueba el ciclo de foco completo.
export const Confirmacion: Story = {
  // Nombre visible.
  name: 'Confirmación',
  // Render del compuesto.
  render: (args) => (
    // Raíz.
    <Dialog {...args}>
      {/* asChild: el disparador es nuestro Button, no un botón extra. */}
      <DialogTrigger asChild><Button variant="destructive">Eliminar pedido</Button></DialogTrigger>
      {/* Panel. */}
      <DialogContent>
        {/* Cabecera. */}
        <DialogHeader>
          {/* Título: da nombre al diálogo. */}
          <DialogTitle>¿Eliminar el pedido PED-1003?</DialogTitle>
          {/* Descripción: explica la consecuencia. */}
          <DialogDescription>Esta acción no se puede deshacer.</DialogDescription>
        {/* Cierre de la cabecera. */}
        </DialogHeader>
        {/* Acciones. */}
        <DialogFooter>
          {/* Cancelar cierra sin hacer nada. */}
          <DialogClose asChild><Button variant="secondary">Cancelar</Button></DialogClose>
          {/* Confirmar. */}
          <DialogClose asChild><Button variant="destructive">Eliminar</Button></DialogClose>
        {/* Cierre de acciones. */}
        </DialogFooter>
      {/* Cierre del panel. */}
      </DialogContent>
    {/* Cierre de la raíz. */}
    </Dialog>
  // Cierre del render.
  ),
  // Abre con teclado, comprueba el foco dentro, cierra con Escape y comprueba que el foco vuelve.
  play: async ({ canvasElement }) => {
    // Consultas dentro de la historia.
    const canvas = within(canvasElement)
    // Disparador.
    const disparador = canvas.getByRole('button', { name: 'Eliminar pedido' })
    // Abre con clic.
    await userEvent.click(disparador)
    // El diálogo vive en un portal: se busca en todo el documento.
    const dialogo = await screen.findByRole('dialog', { name: '¿Eliminar el pedido PED-1003?' })
    // El foco entró al diálogo.
    await waitFor(() => expect(dialogo).toContainElement(document.activeElement as HTMLElement))
    // Escape cierra.
    await userEvent.keyboard('{Escape}')
    // El foco vuelve al disparador (WCAG 2.4.3, orden del foco).
    await waitFor(() => expect(disparador).toHaveFocus())
  // Cierre de play.
  },
// Cierre de Confirmacion.
}
