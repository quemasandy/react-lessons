// clsx une clases condicionales: cn('a', activo && 'b').
import { clsx, type ClassValue } from 'clsx'
// extendTailwindMerge resuelve conflictos (bg-accent + bg-danger → bg-danger) conociendo nuestros nombres.
import { extendTailwindMerge } from 'tailwind-merge'

// tailwind-merge configurado con los nombres de tokens de theme.css, para que sepa que bg-accent y bg-danger chocan.
const twMerge = extendTailwindMerge({
  // Amplía la configuración por defecto.
  extend: {
    // Valores del tema que no son estándar de Tailwind.
    theme: {
      // Colores semánticos.
      color: [
        // Fondos.
        'canvas', 'surface', 'subtle', 'hover', 'overlay',
        // Textos.
        'fg', 'fg-muted', 'fg-disabled', 'on-accent', 'on-danger',
        // Bordes y foco.
        'border', 'border-input', 'focus',
        // Marca.
        'accent', 'accent-hover', 'accent-fg', 'accent-subtle', 'accent-subtle-fg',
        // Peligro.
        'danger', 'danger-hover', 'danger-fg', 'danger-subtle', 'danger-subtle-fg',
        // Éxito y aviso.
        'success-fg', 'success-subtle', 'success-subtle-fg', 'warning-subtle', 'warning-subtle-fg',
      // Cierre de color.
      ],
      // Radios semánticos.
      radius: ['control', 'surface', 'pill'],
      // Sombras semánticas.
      shadow: ['raised'],
    // Cierre de theme.
    },
  // Cierre de extend.
  },
// Cierre de la configuración.
})

// Une clases y deja ganar a la última en caso de conflicto: así className del consumidor puede sobrescribir.
export function cn(...entradas: ClassValue[]) {
  // Primero clsx aplana condiciones; luego twMerge quita duplicados en conflicto.
  return twMerge(clsx(entradas))
// Cierre de cn.
}
