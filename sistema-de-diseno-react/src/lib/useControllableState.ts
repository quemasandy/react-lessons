// Hooks de React para estado y callbacks memorizados.
import { useCallback, useState } from 'react'

// Parámetros del hook: el trío value / defaultValue / onChange que usan Radix, Base UI y React Aria.
type Opciones<T> = {
  // Valor controlado: si llega, manda el padre.
  value?: T
  // Valor inicial cuando el componente es no controlado.
  defaultValue: T
  // Aviso al padre de cada cambio, en ambos modos.
  onChange?: (siguiente: T) => void
// Cierre de Opciones.
}

// Permite que un componente funcione controlado o no controlado con la misma API.
export function useControllableState<T>({ value, defaultValue, onChange }: Opciones<T>) {
  // Estado interno, solo se usa en modo no controlado.
  const [interno, setInterno] = useState(defaultValue)
  // El modo se fija en el primer render y no cambia después, igual que en un <input> nativo.
  const [esControlado] = useState(value !== undefined)
  // Valor que ve el componente: el del padre o el interno.
  const actual = esControlado ? (value as T) : interno

  // Cambia el valor: en no controlado guarda el estado interno; en ambos modos avisa al padre.
  const setValor = useCallback(
    // Recibe el siguiente valor.
    (siguiente: T) => {
      // Solo el modo no controlado guarda su propio estado.
      if (!esControlado) setInterno(siguiente)
      // Avisa al padre.
      onChange?.(siguiente)
    // Cierre del callback.
    },
    // Se recrea si cambia la función del padre.
    [esControlado, onChange],
  // Cierre de useCallback.
  )

  // Devuelve la misma forma que useState para que se lea natural.
  return [actual, setValor] as const
// Cierre del hook.
}
