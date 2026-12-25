// Utilidades de Vitest.
import { describe, expect, it, vi } from 'vitest'
// Renderizado y consultas.
import { render, screen } from '@testing-library/react'
// Interacciones realistas.
import userEvent from '@testing-library/user-event'
// Componente que usa el hook.
import { ToggleButton } from '../components/ToggleButton/ToggleButton'

// Pruebas de los dos modos.
describe('useControllableState (a través de ToggleButton)', () => {
  // No controlado: cambia solo.
  it('en modo no controlado guarda su propio estado', async () => {
    // Espía del aviso.
    const onPressedChange = vi.fn()
    // Renderiza sin pressed.
    render(<ToggleButton onPressedChange={onPressedChange}>Urgentes</ToggleButton>)
    // Pulsa.
    await userEvent.click(screen.getByRole('button', { name: 'Urgentes' }))
    // Cambió.
    expect(screen.getByRole('button')).toHaveAttribute('aria-pressed', 'true')
    // Y avisó.
    expect(onPressedChange).toHaveBeenCalledWith(true)
  // Cierre de la prueba.
  })
  // Controlado: el padre manda.
  it('en modo controlado no cambia si el padre no actualiza', async () => {
    // Espía del aviso.
    const onPressedChange = vi.fn()
    // Renderiza con pressed fijo.
    render(<ToggleButton pressed={false} onPressedChange={onPressedChange}>Urgentes</ToggleButton>)
    // Pulsa.
    await userEvent.click(screen.getByRole('button', { name: 'Urgentes' }))
    // Sigue desactivado porque el padre no cambió pressed.
    expect(screen.getByRole('button')).toHaveAttribute('aria-pressed', 'false')
    // Pero sí pidió el cambio.
    expect(onPressedChange).toHaveBeenCalledWith(true)
  // Cierre de la prueba.
  })
// Cierre de describe.
})
