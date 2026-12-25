// Tipos de CSF.
import type { Meta, StoryObj } from '@storybook/react-vite'
// Utilidades de prueba.
import { expect, fn, userEvent, within } from 'storybook/test'
// Estado para el ejemplo controlado.
import { useState } from 'react'
// Componente.
import { ToggleButton } from './ToggleButton'

// Metadatos.
const meta = {
  // Ruta en el menú.
  title: 'Componentes/ToggleButton',
  // Componente.
  component: ToggleButton,
  // Props por defecto.
  args: { children: 'Solo urgentes', onPressedChange: fn() },
// Cierre de meta.
} satisfies Meta<typeof ToggleButton>

// Exporta los metadatos.
export default meta
// Tipo de historia.
type Story = StoryObj<typeof meta>

// No controlado: guarda su propio estado.
export const NoControlado: Story = {
  // Prueba.
  play: async ({ args, canvasElement }) => {
    // Consultas.
    const canvas = within(canvasElement)
    // Botón.
    const boton = canvas.getByRole('button', { name: 'Solo urgentes' })
    // Pulsa.
    await userEvent.click(boton)
    // Queda activado.
    await expect(boton).toHaveAttribute('aria-pressed', 'true')
    // Avisó al padre.
    await expect(args.onPressedChange).toHaveBeenCalledWith(true)
  // Cierre de play.
  },
// Cierre de NoControlado.
}

// Controlado: el padre guarda el estado y lo muestra.
export const Controlado: Story = {
  // Render con estado en el padre.
  render: function Render(args) {
    // Estado del padre.
    const [activo, setActivo] = useState(true)
    // Pinta el botón y el estado.
    return (
      // Fila.
      <div className="flex items-center gap-3">
        {/* Botón controlado. */}
        <ToggleButton {...args} pressed={activo} onPressedChange={setActivo} />
        {/* Lectura del estado del padre. */}
        <span className="text-sm text-fg-muted">Estado en el padre: {activo ? 'activado' : 'desactivado'}</span>
      {/* Cierre de la fila. */}
      </div>
    // Cierre del return.
    )
  // Cierre del render.
  },
// Cierre de Controlado.
}
