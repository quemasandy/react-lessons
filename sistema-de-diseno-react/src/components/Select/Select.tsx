// Primitiva de Radix: lista desplegable accesible con teclado, búsqueda por letra y role="combobox".
import * as SelectPrimitive from '@radix-ui/react-select'
// Tipos de props.
import type { ComponentProps } from 'react'
// Unión de clases.
import { cn } from '../../lib/cn'
// Iconos.
import { IconCheck, IconChevronDown } from '../icons/icons'
// Clases compartidas con Input.
import { controlClasses } from '../Input/Input'

// Raíz: guarda el valor (controlado con value/onValueChange o no controlado con defaultValue).
export const Select = SelectPrimitive.Root
// Agrupa opciones bajo un título.
export const SelectGroup = SelectPrimitive.Group
// Muestra el valor elegido o el placeholder.
export const SelectValue = SelectPrimitive.Value

// Botón que abre la lista.
export function SelectTrigger({ className, children, ...props }: ComponentProps<typeof SelectPrimitive.Trigger>) {
  // Disparador con el mismo aspecto que un Input.
  return (
    // Elemento de Radix.
    <SelectPrimitive.Trigger
      // Marca de depuración.
      data-slot="select-trigger"
      // Clases: las del control más distribución del icono.
      className={cn(controlClasses, 'flex items-center justify-between gap-2 data-[placeholder]:text-fg-muted', className)}
      // Resto de props.
      {...props}
    // Cierre de la apertura.
    >
      {/* Normalmente un <SelectValue>. */}
      {children}
      {/* Icono decorativo, Radix lo marca como aria-hidden. */}
      <SelectPrimitive.Icon asChild>
        {/* Flecha. */}
        <IconChevronDown className="size-4 opacity-70" />
      {/* Cierre del icono. */}
      </SelectPrimitive.Icon>
    {/* Cierre del disparador. */}
    </SelectPrimitive.Trigger>
  // Cierre del return.
  )
// Cierre de SelectTrigger.
}

// Lista de opciones flotante.
export function SelectContent({ className, children, position = 'popper', ...props }: ComponentProps<typeof SelectPrimitive.Content>) {
  // El portal la saca del flujo para que no la recorte un overflow:hidden.
  return (
    // Portal al final de <body>.
    <SelectPrimitive.Portal>
      {/* Contenido. */}
      <SelectPrimitive.Content
        // Marca de depuración.
        data-slot="select-content"
        // "popper" la coloca debajo del disparador; "item-aligned" imita al select de macOS.
        position={position}
        // Separación del disparador.
        sideOffset={4}
        // Clases.
        className={cn(
          // Superficie elevada.
          'z-50 max-h-(--radix-select-content-available-height) min-w-(--radix-select-trigger-width) overflow-hidden rounded-control border border-border bg-surface text-fg shadow-raised',
          // Clases del consumidor.
          className,
        // Cierre de cn.
        )}
        // Resto de props.
        {...props}
      // Cierre de la apertura.
      >
        {/* El viewport gestiona el desplazamiento con teclado. */}
        <SelectPrimitive.Viewport className="p-1">{children}</SelectPrimitive.Viewport>
      {/* Cierre del contenido. */}
      </SelectPrimitive.Content>
    {/* Cierre del portal. */}
    </SelectPrimitive.Portal>
  // Cierre del return.
  )
// Cierre de SelectContent.
}

// Título de un grupo de opciones.
export function SelectLabel({ className, ...props }: ComponentProps<typeof SelectPrimitive.Label>) {
  // Texto pequeño y atenuado.
  return <SelectPrimitive.Label className={cn('px-2 py-1.5 text-xs font-medium text-fg-muted', className)} {...props} />
// Cierre de SelectLabel.
}

// Una opción.
export function SelectItem({ className, children, ...props }: ComponentProps<typeof SelectPrimitive.Item>) {
  // Opción con role="option" y aria-selected que pone Radix.
  return (
    // Elemento de Radix.
    <SelectPrimitive.Item
      // Marca de depuración.
      data-slot="select-item"
      // Clases: data-highlighted es la opción activa con teclado o puntero.
      className={cn('relative flex cursor-default select-none items-center rounded-[0.25rem] py-1.5 pl-8 pr-2 text-sm outline-none data-[highlighted]:bg-hover data-[disabled]:opacity-50', className)}
      // Resto de props, incluido value.
      {...props}
    // Cierre de la apertura.
    >
      {/* Hueco a la izquierda para la marca. */}
      <span className="absolute left-2 flex size-4 items-center justify-center">
        {/* Solo visible en la opción elegida. */}
        <SelectPrimitive.ItemIndicator>
          {/* Marca. */}
          <IconCheck className="size-4" />
        {/* Cierre del indicador. */}
        </SelectPrimitive.ItemIndicator>
      {/* Cierre del hueco. */}
      </span>
      {/* Texto que también se muestra en el disparador. */}
      <SelectPrimitive.ItemText>{children}</SelectPrimitive.ItemText>
    {/* Cierre de la opción. */}
    </SelectPrimitive.Item>
  // Cierre del return.
  )
// Cierre de SelectItem.
}
