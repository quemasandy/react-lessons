// Slot de Radix: fusiona las props del botón con las del único hijo cuando usamos asChild.
import { Slot } from '@radix-ui/react-slot'
// cva crea una función que devuelve clases según las variantes; VariantProps extrae sus tipos.
import { cva, type VariantProps } from 'class-variance-authority'
// Tipo con todas las props nativas de <button>, incluida ref (React 19 trata ref como una prop más).
import type { ComponentProps } from 'react'
// Utilidad para unir clases y resolver conflictos de Tailwind.
import { cn } from '../../lib/cn'
// Avisos de deprecación.
import { deprecar } from '../../lib/deprecar'

// Receta de estilos: clases base + un mapa por cada eje de variación.
export const buttonVariants = cva(
  // Base: compartida por todas las variantes.
  [
    // Distribución del contenido e icono.
    'inline-flex items-center justify-center gap-2 whitespace-nowrap text-sm',
    // Tokens de componente: radio y peso.
    'rounded-(--ds-button-radius) [font-weight:var(--ds-button-font-weight)]',
    // Transición suave de colores con la duración semántica.
    'transition-colors duration-(--ds-motion-control)',
    // Foco visible solo con teclado (WCAG 2.4.7) y separado del fondo.
    'outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-canvas',
    // Deshabilitado: sin eventos y atenuado.
    'disabled:pointer-events-none disabled:opacity-50',
    // Iconos dentro del botón: tamaño fijo.
    '[&_svg]:size-4 [&_svg]:shrink-0',
  // Cierre de la base.
  ],
  // Configuración de variantes.
  {
    // Ejes de variación.
    variants: {
      // Jerarquía visual: cuánto llama la atención la acción.
      variant: {
        // Acción principal: una por pantalla.
        primary: 'bg-(--ds-button-primary-bg) text-(--ds-button-primary-fg) hover:bg-(--ds-button-primary-bg-hover)',
        // Acción secundaria con borde.
        secondary: 'border border-border-input bg-surface text-fg hover:bg-hover',
        // Acción terciaria sin fondo.
        ghost: 'text-fg hover:bg-hover',
        // Acción que destruye datos.
        destructive: 'bg-danger text-on-danger hover:bg-danger-hover',
        // Alias deprecado de destructive: se conserva hasta la v2 para no romper a nadie.
        danger: 'bg-danger text-on-danger hover:bg-danger-hover',
        // Parece enlace pero sigue siendo botón.
        link: 'text-accent-fg underline-offset-4 hover:underline',
      // Cierre de variant.
      },
      // Tamaño.
      size: {
        // Compacto.
        sm: 'h-(--ds-button-height-sm) px-3',
        // Por defecto.
        md: 'h-(--ds-button-height-md) px-4',
        // Grande y táctil.
        lg: 'h-(--ds-button-height-lg) px-6 text-base',
        // Cuadrado para un solo icono: exige aria-label.
        icon: 'size-(--ds-button-height-md)',
      // Cierre de size.
      },
    // Cierre de variants.
    },
    // Valores cuando no se pasa la prop.
    defaultVariants: {
      // Variante por defecto.
      variant: 'primary',
      // Tamaño por defecto.
      size: 'md',
    // Cierre de defaultVariants.
    },
  // Cierre de la configuración.
  },
// Cierre de cva.
)

// Props públicas: las nativas del botón + las variantes + asChild.
export type ButtonProps = ComponentProps<'button'> &
  // Tipos de variant y size derivados de la receta, sin escribirlos dos veces.
  VariantProps<typeof buttonVariants> & {
    // Renderiza el hijo (por ejemplo un <a>) con los estilos y el comportamiento del botón.
    asChild?: boolean
  // Cierre del tipo.
  }

// Botón del sistema.
export function Button({ className, variant, size, asChild = false, type, ...props }: ButtonProps) {
  // Si alguien usa el alias viejo, le avisamos en desarrollo.
  if (variant === 'danger') deprecar('button-danger', 'Button variant="danger" está deprecado; usa variant="destructive". Se eliminará en la v2.0.0.')
  // Con asChild, el elemento lo pone el hijo; si no, un <button> nativo.
  const Comp = asChild ? Slot : 'button'
  // Renderiza con las clases calculadas; className del consumidor gana en conflictos.
  return (
    // Elemento final.
    <Comp
      // Marca para depurar y para escribir pruebas o estilos de integración.
      data-slot="button"
      // type="button" por defecto evita enviar formularios sin querer; con asChild no aplica.
      type={asChild ? undefined : (type ?? 'button')}
      // Clases de la receta más las del consumidor.
      className={cn(buttonVariants({ variant, size }), className)}
      // Resto de props nativas, incluidas ref, onClick y aria-*.
      {...props}
    // Cierre del elemento.
    />
  // Cierre del return.
  )
// Cierre de Button.
}
