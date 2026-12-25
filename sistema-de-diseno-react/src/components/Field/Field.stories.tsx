// Tipos de CSF.
import type { Meta, StoryObj } from '@storybook/react-vite'
// Utilidades de prueba.
import { expect, within } from 'storybook/test'
// Estado para el ejemplo con validación.
import { useState } from 'react'
// Piezas del campo.
import { Field, FieldControl, FieldDescription, FieldError, FieldLabel } from './Field'
// Controles que se pueden envolver.
import { Input } from '../Input/Input'
// Selector.
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../Select/Select'

// Metadatos.
const meta = {
  // Ruta en el menú.
  title: 'Componentes/Field',
  // Componente raíz.
  component: Field,
// Cierre de meta.
} satisfies Meta<typeof Field>

// Exporta los metadatos.
export default meta
// Tipo de historia.
type Story = StoryObj<typeof meta>

// Campo con ayuda: comprueba que la etiqueta y la ayuda quedan enlazadas al input.
export const ConDescripcion: Story = {
  // Nombre visible.
  name: 'Con descripción',
  // Render del compuesto.
  render: () => (
    // Raíz.
    <Field className="max-w-sm">
      {/* Etiqueta. */}
      <FieldLabel>Correo de facturación</FieldLabel>
      {/* Control: el Input recibe id y aria-describedby. */}
      <FieldControl><Input type="email" /></FieldControl>
      {/* Ayuda. */}
      <FieldDescription>Enviaremos aquí las facturas.</FieldDescription>
    {/* Cierre de la raíz. */}
    </Field>
  // Cierre del render.
  ),
  // Prueba de accesibilidad del enlace etiqueta-control-ayuda.
  play: async ({ canvasElement }) => {
    // Consultas.
    const canvas = within(canvasElement)
    // Encuentra el input por su etiqueta: si esto funciona, htmlFor e id coinciden.
    const input = canvas.getByLabelText('Correo de facturación')
    // La ayuda forma parte de la descripción accesible.
    await expect(input).toHaveAccessibleDescription('Enviaremos aquí las facturas.')
  // Cierre de play.
  },
// Cierre de ConDescripcion.
}

// Campo con validación: el error aparece y se enlaza al escribir mal.
export const ConError: Story = {
  // Nombre visible.
  name: 'Con error',
  // Componente con estado para validar.
  render: function Render() {
    // Valor del campo (controlado).
    const [valor, setValor] = useState('andy@')
    // Regla simple de validación.
    const invalido = !/^\S+@\S+\.\S+$/.test(valor)
    // Pinta el campo.
    return (
      // Raíz con el estado inválido.
      <Field invalid={invalido} className="max-w-sm">
        {/* Etiqueta. */}
        <FieldLabel>Correo</FieldLabel>
        {/* Control. */}
        <FieldControl><Input value={valor} onChange={(e) => setValor(e.target.value)} /></FieldControl>
        {/* Error solo si es inválido. */}
        {invalido && <FieldError>Escribe un correo con dominio, por ejemplo andy@ejemplo.com.</FieldError>}
      {/* Cierre de la raíz. */}
      </Field>
    // Cierre del return.
    )
  // Cierre del render.
  },
  // Comprueba aria-invalid y la descripción de error.
  play: async ({ canvasElement }) => {
    // Consultas.
    const canvas = within(canvasElement)
    // Control.
    const input = canvas.getByLabelText('Correo')
    // Marcado como inválido.
    await expect(input).toHaveAttribute('aria-invalid', 'true')
    // El error se anuncia como descripción.
    await expect(input).toHaveAccessibleDescription(/dominio/)
  // Cierre de play.
  },
// Cierre de ConError.
}

// El mismo Field envuelve un Select: la pieza no sabe qué control lleva dentro.
export const ConSelect: Story = {
  // Nombre visible.
  name: 'Con Select',
  // Render.
  render: () => (
    // Raíz.
    <Field className="max-w-sm">
      {/* Etiqueta. */}
      <FieldLabel>País</FieldLabel>
      {/* Raíz del selector. */}
      <Select defaultValue="ec">
        {/* El disparador recibe id y ARIA. */}
        <FieldControl><SelectTrigger><SelectValue /></SelectTrigger></FieldControl>
        {/* Opciones. */}
        <SelectContent>
          {/* Ecuador. */}
          <SelectItem value="ec">Ecuador</SelectItem>
          {/* Colombia. */}
          <SelectItem value="co">Colombia</SelectItem>
          {/* Perú. */}
          <SelectItem value="pe">Perú</SelectItem>
        {/* Cierre de opciones. */}
        </SelectContent>
      {/* Cierre del selector. */}
      </Select>
      {/* Ayuda. */}
      <FieldDescription>Define la moneda de cobro.</FieldDescription>
    {/* Cierre de la raíz. */}
    </Field>
  // Cierre del render.
  ),
// Cierre de ConSelect.
}
