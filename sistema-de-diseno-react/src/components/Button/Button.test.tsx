// Utilidades de Vitest.
import { afterEach, describe, expect, it, vi } from 'vitest'
// Renderizado y consultas.
import { render, screen } from '@testing-library/react'
// Componente.
import { Button } from './Button'

// Pruebas del contrato público del botón.
describe('Button', () => {
  // Restaura los espías de consola.
  afterEach(() => vi.restoreAllMocks())
  // Por defecto no envía formularios.
  it('usa type="button" por defecto', () => {
    // Renderiza.
    render(<Button>Guardar</Button>)
    // Atributo.
    expect(screen.getByRole('button', { name: 'Guardar' })).toHaveAttribute('type', 'button')
  // Cierre de la prueba.
  })
  // className del consumidor gana en conflictos.
  it('deja que className sobrescriba la receta', () => {
    // Renderiza con un fondo distinto.
    render(<Button className="bg-danger">Borrar</Button>)
    // La clase de la receta desaparece y queda la del consumidor.
    expect(screen.getByRole('button').className).toContain('bg-danger')
  // Cierre de la prueba.
  })
  // asChild cambia el elemento.
  it('con asChild renderiza el hijo con los estilos del botón', () => {
    // Renderiza un enlace.
    render(<Button asChild><a href="/pedidos">Pedidos</a></Button>)
    // Es un enlace, no un botón.
    const enlace = screen.getByRole('link', { name: 'Pedidos' })
    // Tiene la marca y no el atributo type.
    expect(enlace).toHaveAttribute('data-slot', 'button')
    // Un <a> no lleva type.
    expect(enlace).not.toHaveAttribute('type')
  // Cierre de la prueba.
  })
  // Reenvía la ref (en React 19, ref es una prop).
  it('entrega la ref al elemento del DOM', () => {
    // Ref de objeto.
    const ref = { current: null as HTMLButtonElement | null }
    // Renderiza.
    render(<Button ref={ref}>Ok</Button>)
    // La ref apunta al botón.
    expect(ref.current).toBeInstanceOf(HTMLButtonElement)
  // Cierre de la prueba.
  })
  // La variante vieja avisa una sola vez.
  it('avisa de la variante deprecada "danger" una sola vez', () => {
    // Espía de console.warn.
    const aviso = vi.spyOn(console, 'warn').mockImplementation(() => {})
    // Dos botones con la variante vieja.
    render(<><Button variant="danger">A</Button><Button variant="danger">B</Button></>)
    // Un solo aviso.
    expect(aviso).toHaveBeenCalledTimes(1)
    // Con la alternativa.
    expect(aviso.mock.calls[0][0]).toContain('variant="destructive"')
  // Cierre de la prueba.
  })
// Cierre de describe.
})
