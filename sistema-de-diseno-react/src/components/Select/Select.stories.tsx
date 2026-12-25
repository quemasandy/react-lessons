// Tipos de CSF.
import type { Meta, StoryObj } from '@storybook/react-vite'
// Piezas del selector.
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from './Select'

// Metadatos.
const meta = {
  // Ruta en el menú.
  title: 'Componentes/Select',
  // Componente raíz.
  component: Select,
  // Render común.
  render: (args) => (
    // Raíz con las props de la historia.
    <Select {...args}>
      {/* Disparador con nombre accesible propio (sin Field). */}
      <SelectTrigger aria-label="Estado del pedido" className="w-56"><SelectValue placeholder="Elige un estado" /></SelectTrigger>
      {/* Opciones. */}
      <SelectContent>
        {/* Grupo con título. */}
        <SelectGroup>
          {/* Título del grupo. */}
          <SelectLabel>Abiertos</SelectLabel>
          {/* Opción. */}
          <SelectItem value="pendiente">Pendiente</SelectItem>
          {/* Opción. */}
          <SelectItem value="en-ruta">En ruta</SelectItem>
        {/* Cierre del grupo. */}
        </SelectGroup>
        {/* Otro grupo. */}
        <SelectGroup>
          {/* Título del grupo. */}
          <SelectLabel>Cerrados</SelectLabel>
          {/* Opción. */}
          <SelectItem value="entregado">Entregado</SelectItem>
          {/* Opción deshabilitada: el teclado la salta. */}
          <SelectItem value="cancelado" disabled>Cancelado</SelectItem>
        {/* Cierre del grupo. */}
        </SelectGroup>
      {/* Cierre de opciones. */}
      </SelectContent>
    {/* Cierre de la raíz. */}
    </Select>
  // Cierre del render.
  ),
// Cierre de meta.
} satisfies Meta<typeof Select>

// Exporta los metadatos.
export default meta
// Tipo de historia.
type Story = StoryObj<typeof meta>

// Sin valor: muestra el placeholder.
export const ConPlaceholder: Story = {}
// Con valor inicial.
export const ConValor: Story = { args: { defaultValue: 'en-ruta' } }
// Deshabilitado.
export const Deshabilitado: Story = { args: { disabled: true } }
