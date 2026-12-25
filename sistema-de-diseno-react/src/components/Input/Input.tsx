// Props nativas de <input>, incluida ref.
import type { ComponentProps } from 'react'
// Unión de clases.
import { cn } from '../../lib/cn'

// Clases compartidas por Input y por el disparador del Select, para que se vean de la misma familia.
export const controlClasses = cn(
  // Tamaño y forma desde los tokens de componente.
  'h-(--ds-input-height) w-full rounded-(--ds-input-radius) px-3 text-sm',
  // Colores de superficie y borde.
  'border border-(--ds-input-border) bg-surface text-fg placeholder:text-fg-muted',
  // Foco visible.
  'outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-1 focus-visible:ring-offset-canvas',
  // Estado inválido: lo activa aria-invalid, el mismo atributo que lee el lector de pantalla.
  'aria-invalid:border-(--ds-input-border-invalid) aria-invalid:focus-visible:ring-danger-fg',
  // Deshabilitado.
  'disabled:cursor-not-allowed disabled:opacity-50',
// Cierre de cn.
)

// Campo de texto: un <input> nativo con estilos; la etiqueta y los mensajes los pone Field.
export function Input({ className, type = 'text', ...props }: ComponentProps<'input'>) {
  // Input nativo: conserva toda su accesibilidad sin reimplementarla.
  return <input data-slot="input" type={type} className={cn(controlClasses, className)} {...props} />
// Cierre de Input.
}
