// Tipos de CSF.
import type { Meta, StoryObj } from '@storybook/react-vite'
// Utilidades de prueba.
import { expect, userEvent, within } from 'storybook/test'
// Componente.
import { Checkbox } from './Checkbox'

// Metadatos.
const meta = {
  // Ruta en el menú.
  title: 'Componentes/Checkbox',
  // Componente.
  component: Checkbox,
  // La casilla se acompaña de su etiqueta; el render la añade.
  render: (args) => (
    // Fila con casilla y texto.
    <div className="flex items-center gap-2">
      {/* Casilla con id para la etiqueta. */}
      <Checkbox id="terminos" {...args} />
      {/* Etiqueta nativa: pulsarla marca la casilla. */}
      <label htmlFor="terminos" className="text-sm">Recibir el resumen semanal</label>
    {/* Cierre de la fila. */}
    </div>
  // Cierre del render.
  ),
// Cierre de meta.
} satisfies Meta<typeof Checkbox>

// Exporta los metadatos.
export default meta
// Tipo de historia.
type Story = StoryObj<typeof meta>

// Sin marcar; prueba que Espacio la marca.
export const SinMarcar: Story = {
  // Prueba de teclado.
  play: async ({ canvasElement }) => {
    // Consultas.
    const canvas = within(canvasElement)
    // La casilla por su etiqueta.
    const casilla = canvas.getByRole('checkbox', { name: 'Recibir el resumen semanal' })
    // Lleva el foco con Tab.
    await userEvent.tab()
    // Pulsa Espacio.
    await userEvent.keyboard(' ')
    // Queda marcada.
    await expect(casilla).toBeChecked()
  // Cierre de play.
  },
// Cierre de SinMarcar.
}
// Marcada desde el inicio.
export const Marcada: Story = { args: { defaultChecked: true } }
// Indeterminada: «algunos» seleccionados en una tabla.
export const Indeterminada: Story = { args: { checked: 'indeterminate' } }
// Deshabilitada.
export const Deshabilitada: Story = { args: { disabled: true } }
