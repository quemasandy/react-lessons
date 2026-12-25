// Utilidades de Vitest.
import { describe, expect, it } from 'vitest'
// Renderizado y consultas.
import { render, screen } from '@testing-library/react'
// Piezas.
import { Field, FieldControl, FieldDescription, FieldError, FieldLabel } from './Field'
// Control.
import { Input } from '../Input/Input'

// Ejemplo reutilizable con o sin error.
function Ejemplo({ error }: { error?: string }) {
  // Campo completo.
  return (
    // Raíz con el estado.
    <Field invalid={Boolean(error)}>
      {/* Etiqueta. */}
      <FieldLabel>Nombre</FieldLabel>
      {/* Control. */}
      <FieldControl><Input /></FieldControl>
      {/* Ayuda. */}
      <FieldDescription>Como aparece en tu documento.</FieldDescription>
      {/* Error opcional. */}
      {error && <FieldError>{error}</FieldError>}
    {/* Cierre de la raíz. */}
    </Field>
  // Cierre del return.
  )
// Cierre de Ejemplo.
}

// Pruebas del cableado accesible.
describe('Field', () => {
  // La etiqueta y la ayuda llegan al control.
  it('enlaza etiqueta y descripción', () => {
    // Renderiza sin error.
    render(<Ejemplo />)
    // El input se encuentra por su etiqueta.
    const input = screen.getByLabelText('Nombre')
    // La ayuda es su descripción accesible.
    expect(input).toHaveAccessibleDescription('Como aparece en tu documento.')
    // No está marcado como inválido.
    expect(input).not.toHaveAttribute('aria-invalid')
  // Cierre de la prueba.
  })
  // El error se añade y se quita de aria-describedby.
  it('añade y quita el error de la descripción', () => {
    // Renderiza con error.
    const { rerender } = render(<Ejemplo error="Escribe tu nombre." />)
    // Control.
    const input = screen.getByLabelText('Nombre')
    // Inválido.
    expect(input).toHaveAttribute('aria-invalid', 'true')
    // Ayuda y error en la descripción.
    expect(input).toHaveAccessibleDescription('Como aparece en tu documento. Escribe tu nombre.')
    // Corrige.
    rerender(<Ejemplo />)
    // Solo queda la ayuda.
    expect(input).toHaveAccessibleDescription('Como aparece en tu documento.')
  // Cierre de la prueba.
  })
  // Uso incorrecto con un error claro.
  it('explica el error si una pieza va fuera de Field', () => {
    // Renderizar la etiqueta sola lanza.
    expect(() => render(<FieldLabel>Suelta</FieldLabel>)).toThrow('<FieldLabel> debe ir dentro de <Field>.')
  // Cierre de la prueba.
  })
// Cierre de describe.
})
