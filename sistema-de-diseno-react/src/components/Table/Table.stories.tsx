// Tipos de CSF.
import type { Meta, StoryObj } from '@storybook/react-vite'
// Piezas de la tabla.
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from './Table'
// Insignias de estado.
import { Badge, type BadgeProps } from '../Badge/Badge'

// Datos de ejemplo.
const pedidos: { id: string; cliente: string; total: string; estado: string; tono: BadgeProps['tone'] }[] = [
  // Pedido pagado.
  { id: 'PED-1001', cliente: 'Café Mitad del Mundo', total: '48,90 USD', estado: 'Pagado', tono: 'success' },
  // Pedido pendiente.
  { id: 'PED-1002', cliente: 'Librería Guayasamín', total: '120,00 USD', estado: 'Pendiente', tono: 'warning' },
  // Pedido rechazado.
  { id: 'PED-1003', cliente: 'Ferretería La Ronda', total: '15,25 USD', estado: 'Rechazado', tono: 'danger' },
// Cierre de los datos.
]

// Metadatos.
const meta = {
  // Ruta en el menú.
  title: 'Componentes/Table',
  // Componente raíz.
  component: Table,
// Cierre de meta.
} satisfies Meta<typeof Table>

// Exporta los metadatos.
export default meta
// Tipo de historia.
type Story = StoryObj<typeof meta>

// Tabla de pedidos con insignias.
export const Pedidos: Story = {
  // Render.
  render: () => (
    // Tabla.
    <Table>
      {/* Leyenda: nombre accesible de la tabla. */}
      <TableCaption>Pedidos de hoy</TableCaption>
      {/* Cabecera. */}
      <TableHeader>
        {/* Fila de títulos. */}
        <TableRow>
          {/* Columna. */}
          <TableHead>Pedido</TableHead>
          {/* Columna. */}
          <TableHead>Cliente</TableHead>
          {/* Columna numérica alineada a la derecha. */}
          <TableHead className="text-right">Total</TableHead>
          {/* Columna. */}
          <TableHead>Estado</TableHead>
        {/* Cierre de la fila. */}
        </TableRow>
      {/* Cierre de la cabecera. */}
      </TableHeader>
      {/* Cuerpo. */}
      <TableBody>
        {/* Una fila por pedido. */}
        {pedidos.map((p) => (
          // Fila.
          <TableRow key={p.id}>
            {/* Id en monoespaciada. */}
            <TableCell className="font-mono">{p.id}</TableCell>
            {/* Cliente. */}
            <TableCell>{p.cliente}</TableCell>
            {/* Total con cifras tabulares. */}
            <TableCell className="text-right tabular-nums">{p.total}</TableCell>
            {/* Estado. */}
            <TableCell><Badge tone={p.tono}>{p.estado}</Badge></TableCell>
          {/* Cierre de la fila. */}
          </TableRow>
        // Cierre del map.
        ))}
      {/* Cierre del cuerpo. */}
      </TableBody>
    {/* Cierre de la tabla. */}
    </Table>
  // Cierre del render.
  ),
// Cierre de Pedidos.
}
