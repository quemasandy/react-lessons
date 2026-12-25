// Primitiva headless de Radix: teclado (Espacio), role="checkbox", aria-checked e indeterminado.
import * as CheckboxPrimitive from '@radix-ui/react-checkbox'
// Tipos de props.
import type { ComponentProps } from 'react'
// Unión de clases.
import { cn } from '../../lib/cn'
// Icono de la marca.
import { IconCheck } from '../icons/icons'

// Casilla de verificación: Radix pone el comportamiento, nosotros los estilos.
export function Checkbox({ className, ...props }: ComponentProps<typeof CheckboxPrimitive.Root>) {
  // Raíz de Radix: un <button role="checkbox">.
  return (
    // Elemento interactivo.
    <CheckboxPrimitive.Root
      // Marca de depuración.
      data-slot="checkbox"
      // Clases.
      className={cn(
        // Tamaño cuadrado y forma.
        'peer size-4 shrink-0 rounded-[0.25rem] border border-(--ds-input-border) bg-surface',
        // Foco visible.
        'outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-canvas',
        // Marcada: Radix pone data-state="checked".
        'data-[state=checked]:border-accent data-[state=checked]:bg-accent data-[state=checked]:text-on-accent',
        // Inválida.
        'aria-invalid:border-danger-fg',
        // Deshabilitada.
        'disabled:cursor-not-allowed disabled:opacity-50',
        // Clases del consumidor.
        className,
      // Cierre de cn.
      )}
      // Resto de props: checked, defaultChecked, onCheckedChange, ref…
      {...props}
    // Cierre de la apertura.
    >
      {/* El indicador solo se monta cuando está marcada. */}
      <CheckboxPrimitive.Indicator className="flex items-center justify-center">
        {/* Marca. */}
        <IconCheck className="size-3.5" />
      {/* Cierre del indicador. */}
      </CheckboxPrimitive.Indicator>
    {/* Cierre de la raíz. */}
    </CheckboxPrimitive.Root>
  // Cierre del return.
  )
// Cierre de Checkbox.
}
