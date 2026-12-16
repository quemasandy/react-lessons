// Rol: hook que devuelve la hora actual y re-renderiza cada `intervalMs` (para cuentas regresivas).
// Capa: hook de React.
import { useEffect, useState } from 'react'

export function useNow(intervalMs = 1000): number {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), intervalMs)
    // La función de limpieza evita intervals "huérfanos" cuando el componente se desmonta.
    return () => clearInterval(id)
  }, [intervalMs])
  return now
}
