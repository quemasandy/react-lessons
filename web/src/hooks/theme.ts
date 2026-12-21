import { createContext, useContext } from 'react'
export const ThemeContext = createContext<{ dark: boolean; toggle: () => void } | null>(null)
export function useTheme() {
  const value = useContext(ThemeContext)
  if (!value) throw new Error('Missing theme provider')
  return value
}
