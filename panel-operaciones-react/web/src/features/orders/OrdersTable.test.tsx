// Funciones para dibujar y consultar el DOM como lo haría una persona.
import { render, screen, within } from '@testing-library/react'
// Simula clics y teclas reales, con sus eventos intermedios.
import userEvent from '@testing-library/user-event'
// API de pruebas de Vitest.
import { describe, expect, it, vi } from 'vitest'
// Formato de dinero, para no depender de cómo escribe la configuración regional.
import { formatCurrency } from '../../shared/format'
// Pedidos falsos de prueba.
import { sampleOrders } from '../../test/fixtures'
// Componente que se prueba.
import { OrdersTable } from './OrdersTable'

// Props por defecto; cada prueba cambia solo lo que necesita.
function renderTable(overrides: Partial<Parameters<typeof OrdersTable>[0]> = {}) {
  // Funciones espía para saber si la tabla avisó al padre.
  const props = { orders: sampleOrders, sortBy: 'createdAt' as const, sortDir: 'desc' as const, onSort: vi.fn(), selectedId: null, onSelect: vi.fn(), highlightIds: [], ...overrides }
  // Dibuja la tabla.
  render(<OrdersTable {...props} />)
  // Devuelve las props para revisar los espías.
  return props
// Cierre de renderTable.
}

// Pruebas de la tabla: solo pinta y avisa, así que se prueba sin servidor ni caché.
describe('OrdersTable', () => {
  // Una fila por pedido con sus datos formateados.
  it('muestra una fila por pedido', () => {
    // Dibuja con los dos pedidos de ejemplo.
    renderTable()
    // Busca la fila por su contenido accesible.
    const row = screen.getByRole('row', { name: /PED-1001/ })
    // La fila tiene el cliente.
    expect(within(row).getByText('Tienda Demo Norte')).toBeInTheDocument()
    // Y el total formateado.
    expect(within(row).getByText(formatCurrency(10.5))).toBeInTheDocument()
  // Cierre de la prueba.
  });

  // Sin pedidos, un mensaje en lugar de filas vacías.
  it('muestra el estado vacío', () => {
    // Dibuja sin pedidos.
    renderTable({ orders: [] })
    // Aparece el mensaje.
    expect(screen.getByText('No hay pedidos con estos filtros.')).toBeInTheDocument()
  // Cierre de la prueba.
  });

  // Pulsar un encabezado pide ese orden al padre.
  it('avisa al pulsar una columna ordenable', async () => {
    // Prepara el simulador de la persona usuaria.
    const user = userEvent.setup()
    // Dibuja y guarda los espías.
    const { onSort } = renderTable()
    // Pulsa el encabezado Total.
    await user.click(screen.getByRole('button', { name: 'Total' }))
    // La tabla avisó con la columna correcta.
    expect(onSort).toHaveBeenCalledWith('total')
  // Cierre de la prueba.
  });

  // Pulsar el id abre el detalle.
  it('avisa al pulsar el id de un pedido', async () => {
    // Prepara el simulador.
    const user = userEvent.setup()
    // Dibuja y guarda los espías.
    const { onSelect } = renderTable()
    // Pulsa el id.
    await user.click(screen.getByRole('button', { name: 'PED-1002' }))
    // La tabla avisó con el id.
    expect(onSelect).toHaveBeenCalledWith('PED-1002')
  // Cierre de la prueba.
  });
// Cierre del grupo.
});
