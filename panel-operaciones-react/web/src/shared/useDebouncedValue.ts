// Hooks de estado y de efecto.
import { useEffect, useState } from 'react'

// Devuelve `value` solo cuando lleva `delayMs` sin cambiar; evita una petición por cada tecla.
export function useDebouncedValue<T>(value: T, delayMs = 300): T {
  // Último valor que se dejó pasar.
  const [debounced, setDebounced] = useState(value)

  // Cada vez que cambia el valor, programa la actualización.
  useEffect(() => {
    // Temporizador que copia el valor tras la espera.
    const timer = setTimeout(() => setDebounced(value), delayMs)
    // Si el valor cambia antes, la limpieza cancela el temporizador anterior.
    return () => clearTimeout(timer)
  // Se repite cuando cambia el valor o la espera.
  }, [value, delayMs])

  // Devuelve el valor estabilizado.
  return debounced
// Cierre de useDebouncedValue.
}
