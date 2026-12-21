import { it, expect } from 'vitest'
import { render, screen, renderHook, act } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ThemeProvider } from '@/app/ThemeProvider'
import { useTheme } from '@/hooks/theme'
import { Quantity } from '../cart/Quantity'
import Snapshot from './Snapshot'
import { useState } from 'react'

it('stores a theme through the context hook and restores it on remount', () => {
  const theme = renderHook(() => useTheme(), { wrapper: ThemeProvider })
  act(() => theme.result.current.toggle())
  expect(document.documentElement).toHaveAttribute('data-theme', 'dark')
  theme.unmount()
  expect(renderHook(() => useTheme(), { wrapper: ThemeProvider }).result.current.dark).toBe(true)
})
it('shows the difference between replacement, functional update and reset by key', async () => {
  const user = userEvent.setup()
  render(<Snapshot />)
  await user.click(screen.getByText('3 reemplazos'))
  expect(screen.getByRole('heading')).toHaveTextContent('2 bolsas')
  await user.click(screen.getByText('3 funciones'))
  expect(screen.getByRole('heading')).toHaveTextContent('5 bolsas')
  await user.click(screen.getByText('Cambiar lote y reiniciar'))
  expect(screen.getByRole('heading')).toHaveTextContent('1 bolsa')
})
it('disables quantity controls at both bounds', async () => {
  function Example() {
    const [quantity, setQuantity] = useState(1)
    return <Quantity value={quantity} max={2} onChange={setQuantity} />
  }
  render(<Example />)
  expect(screen.getByLabelText('Decrease quantity')).toBeDisabled()
  await userEvent.click(screen.getByLabelText('Increase quantity'))
  expect(screen.getByLabelText('Increase quantity')).toBeDisabled()
  expect(screen.getByLabelText('Quantity')).toHaveTextContent('2')
})
