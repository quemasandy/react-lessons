// Tipos de CSF.
import type { Meta, StoryObj } from '@storybook/react-vite'
// Utilidades de prueba.
import { expect, userEvent, within } from 'storybook/test'
// Piezas.
import { Tabs, TabsContent, TabsList, TabsTrigger } from './Tabs'

// Metadatos.
const meta = {
  // Ruta en el menú.
  title: 'Componentes/Tabs',
  // Componente raíz.
  component: Tabs,
  // Pestaña inicial.
  args: { defaultValue: 'resumen' },
  // Render común.
  render: (args) => (
    // Raíz.
    <Tabs {...args} className="max-w-md">
      {/* Lista con nombre accesible. */}
      <TabsList aria-label="Detalle del pedido">
        {/* Pestaña. */}
        <TabsTrigger value="resumen">Resumen</TabsTrigger>
        {/* Pestaña. */}
        <TabsTrigger value="pagos">Pagos</TabsTrigger>
        {/* Pestaña. */}
        <TabsTrigger value="historial">Historial</TabsTrigger>
      {/* Cierre de la lista. */}
      </TabsList>
      {/* Panel. */}
      <TabsContent value="resumen" className="text-sm">3 productos · total 48,90 USD</TabsContent>
      {/* Panel. */}
      <TabsContent value="pagos" className="text-sm">Tarjeta terminada en 4242 · aprobado</TabsContent>
      {/* Panel. */}
      <TabsContent value="historial" className="text-sm">Creado hoy a las 09:12</TabsContent>
    {/* Cierre de la raíz. */}
    </Tabs>
  // Cierre del render.
  ),
// Cierre de meta.
} satisfies Meta<typeof Tabs>

// Exporta los metadatos.
export default meta
// Tipo de historia.
type Story = StoryObj<typeof meta>

// Navegación con flechas, el patrón de teclado de ARIA para pestañas.
export const PorDefecto: Story = {
  // Prueba de teclado.
  play: async ({ canvasElement }) => {
    // Consultas.
    const canvas = within(canvasElement)
    // Entra con Tab a la pestaña activa.
    await userEvent.tab()
    // Flecha derecha pasa a la siguiente.
    await userEvent.keyboard('{ArrowRight}')
    // «Pagos» queda seleccionada.
    await expect(canvas.getByRole('tab', { name: 'Pagos' })).toHaveAttribute('aria-selected', 'true')
  // Cierre de play.
  },
// Cierre de PorDefecto.
}
