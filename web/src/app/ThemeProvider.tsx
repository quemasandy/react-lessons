import { useState, useEffect, type ReactNode } from 'react'
import { ThemeContext } from '@/hooks/theme'

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [dark, setDark] = useState(() => localStorage.getItem('latitude-theme') === 'dark')
  // El documento y localStorage viven fuera del árbol React. Este sí es un
  // efecto de sincronización. Aplicarlo a html incluye los diálogos en portales.
  useEffect(() => {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light'
    localStorage.setItem('latitude-theme', dark ? 'dark' : 'light')
  }, [dark])
  return (
    <ThemeContext value={{ dark, toggle: () => setDark((value) => !value) }}>
      {children}
    </ThemeContext>
  )
}
