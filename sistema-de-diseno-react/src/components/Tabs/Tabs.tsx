// Primitiva de Radix: role="tablist", flechas para moverse, activación automática y roving tabindex.
import * as TabsPrimitive from '@radix-ui/react-tabs'
// Tipos de props.
import type { ComponentProps } from 'react'
// Unión de clases.
import { cn } from '../../lib/cn'

// Raíz: value/onValueChange o defaultValue.
export function Tabs({ className, ...props }: ComponentProps<typeof TabsPrimitive.Root>) {
  // Columna con separación.
  return <TabsPrimitive.Root data-slot="tabs" className={cn('grid gap-3', className)} {...props} />
// Cierre de Tabs.
}

// Lista de pestañas.
export function TabsList({ className, ...props }: ComponentProps<typeof TabsPrimitive.List>) {
  // Barra con fondo sutil.
  return <TabsPrimitive.List data-slot="tabs-list" className={cn('inline-flex w-fit items-center gap-1 rounded-control bg-subtle p-1', className)} {...props} />
// Cierre de TabsList.
}

// Una pestaña.
export function TabsTrigger({ className, ...props }: ComponentProps<typeof TabsPrimitive.Trigger>) {
  // Botón con role="tab" y aria-selected.
  return (
    // Elemento de Radix.
    <TabsPrimitive.Trigger
      // Marca de depuración.
      data-slot="tabs-trigger"
      // Clases.
      className={cn(
        // Forma y texto.
        'inline-flex h-8 items-center rounded-[0.25rem] px-3 text-sm font-medium text-fg-muted transition-colors',
        // Activa: Radix pone data-state="active".
        'data-[state=active]:bg-surface data-[state=active]:text-fg data-[state=active]:shadow-raised',
        // Foco visible.
        'outline-none focus-visible:ring-2 focus-visible:ring-focus',
        // Deshabilitada.
        'disabled:opacity-50',
        // Clases del consumidor.
        className,
      // Cierre de cn.
      )}
      // Resto de props, incluido value.
      {...props}
    // Cierre del elemento.
    />
  // Cierre del return.
  )
// Cierre de TabsTrigger.
}

// Panel de una pestaña.
export function TabsContent({ className, ...props }: ComponentProps<typeof TabsPrimitive.Content>) {
  // role="tabpanel" enlazado con su pestaña; enfocable para que el teclado llegue al contenido.
  return <TabsPrimitive.Content data-slot="tabs-content" className={cn('rounded-control outline-none focus-visible:ring-2 focus-visible:ring-focus', className)} {...props} />
// Cierre de TabsContent.
}
