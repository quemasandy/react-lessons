// Tipos de CSF (Component Story Format) para React con Vite.
import type { Meta, StoryObj } from '@storybook/react-vite'
// Utilidades de prueba que corren dentro de la historia.
import { expect, fn, userEvent, within } from 'storybook/test'
// Componente documentado.
import { Button } from './Button'

// Metadatos: título en el menú, componente y valores por defecto de los controles.
const meta = {
  // Ruta en la barra lateral.
  title: 'Componentes/Button',
  // Componente que documenta.
  component: Button,
  // Props iniciales de todas las historias.
  args: { children: 'Guardar cambios', onClick: fn() },
  // Controles de la tabla de props.
  argTypes: {
    // Selector de variante (danger se oculta porque está deprecado).
    variant: { control: 'select', options: ['primary', 'secondary', 'ghost', 'destructive', 'link'] },
    // Selector de tamaño.
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg', 'icon'] },
  // Cierre de argTypes.
  },
// `satisfies` comprueba el tipo sin perder la inferencia de args.
} satisfies Meta<typeof Button>

// Exporta los metadatos.
export default meta
// Tipo de cada historia.
type Story = StoryObj<typeof meta>

// Acción principal; además prueba que el clic llama al manejador.
export const Primary: Story = {
  // Variante.
  args: { variant: 'primary' },
  // Prueba de interacción que corre en el navegador y en Vitest.
  play: async ({ args, canvasElement }) => {
    // Consultas limitadas a la historia.
    const canvas = within(canvasElement)
    // Hace clic como lo haría una persona.
    await userEvent.click(canvas.getByRole('button', { name: 'Guardar cambios' }))
    // Comprueba que se llamó a onClick una vez.
    await expect(args.onClick).toHaveBeenCalledTimes(1)
  // Cierre de play.
  },
// Cierre de Primary.
}

// Acción secundaria.
export const Secondary: Story = { args: { variant: 'secondary', children: 'Cancelar' } }
// Acción terciaria.
export const Ghost: Story = { args: { variant: 'ghost', children: 'Ver más' } }
// Acción destructiva.
export const Destructive: Story = { args: { variant: 'destructive', children: 'Eliminar pedido' } }
// Aspecto de enlace.
export const Link: Story = { args: { variant: 'link', children: 'Olvidé mi contraseña' } }

// Todos los tamaños juntos.
export const Tamanos: Story = {
  // Nombre visible.
  name: 'Tamaños',
  // Render propio para mostrar varios a la vez.
  render: (args) => (
    // Fila alineada.
    <div className="flex items-center gap-3">
      {/* Pequeño. */}
      <Button {...args} size="sm">Pequeño</Button>
      {/* Mediano. */}
      <Button {...args} size="md">Mediano</Button>
      {/* Grande. */}
      <Button {...args} size="lg">Grande</Button>
      {/* Solo icono: sin texto visible, aria-label le da nombre accesible. */}
      <Button {...args} size="icon" aria-label="Añadir">
        {/* Icono decorativo de suma. */}
        <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden="true"><path d="M8 3v10M3 8h10" strokeLinecap="round" /></svg>
      {/* Cierre del botón de icono. */}
      </Button>
    {/* Cierre de la fila. */}
    </div>
  // Cierre del render.
  ),
// Cierre de Tamanos.
}

// Deshabilitado.
export const Deshabilitado: Story = { args: { disabled: true } }

// asChild: un enlace real con aspecto de botón (navega, se abre en otra pestaña, etc.).
export const ComoEnlace: Story = {
  // Nombre visible.
  name: 'asChild (enlace)',
  // El hijo es un <a>; el botón le pasa clases y props.
  args: { asChild: true, children: <a href="#pedidos">Ir a pedidos</a> },
  // Comprueba que el DOM final es un enlace, no un botón.
  play: async ({ canvasElement }) => {
    // Consultas.
    const canvas = within(canvasElement)
    // Busca por rol de enlace.
    await expect(canvas.getByRole('link', { name: 'Ir a pedidos' })).toHaveAttribute('data-slot', 'button')
  // Cierre de play.
  },
// Cierre de ComoEnlace.
}
