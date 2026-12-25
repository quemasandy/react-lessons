// cva para la receta de variantes.
import { cva, type VariantProps } from 'class-variance-authority'
// Props nativas de <span>.
import type { ComponentProps } from 'react'
// Unión de clases.
import { cn } from '../../lib/cn'

// Receta de la insignia: el tono comunica estado, nunca solo con color (el texto también lo dice).
export const badgeVariants = cva(
  // Base: píldora pequeña con texto.
  'inline-flex items-center gap-1 rounded-pill px-2 py-0.5 text-xs font-medium',
  // Variantes.
  {
    // Ejes.
    variants: {
      // Tono semántico.
      tone: {
        // Gris neutro.
        neutral: 'bg-subtle text-fg',
        // Informativo con color de marca.
        info: 'bg-accent-subtle text-accent-subtle-fg',
        // Éxito.
        success: 'bg-success-subtle text-success-subtle-fg',
        // Aviso.
        warning: 'bg-warning-subtle text-warning-subtle-fg',
        // Error.
        danger: 'bg-danger-subtle text-danger-subtle-fg',
      // Cierre de tone.
      },
    // Cierre de variants.
    },
    // Tono por defecto.
    defaultVariants: { tone: 'neutral' },
  // Cierre de la configuración.
  },
// Cierre de cva.
)

// Props públicas.
export type BadgeProps = ComponentProps<'span'> & VariantProps<typeof badgeVariants>

// Insignia de estado.
export function Badge({ className, tone, ...props }: BadgeProps) {
  // Un <span> con la receta aplicada.
  return <span data-slot="badge" className={cn(badgeVariants({ tone }), className)} {...props} />
// Cierre de Badge.
}
