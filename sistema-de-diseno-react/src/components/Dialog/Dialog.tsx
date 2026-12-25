// Primitiva de Radix: atrapa el foco, cierra con Escape, devuelve el foco al disparador y bloquea el scroll.
import * as DialogPrimitive from '@radix-ui/react-dialog'
// Tipos de props.
import type { ComponentProps } from 'react'
// Unión de clases.
import { cn } from '../../lib/cn'
// Icono de cerrar.
import { IconX } from '../icons/icons'

// Raíz: open/onOpenChange (controlado) o defaultOpen (no controlado).
export const Dialog = DialogPrimitive.Root
// Botón que lo abre; con asChild usa nuestro <Button>.
export const DialogTrigger = DialogPrimitive.Trigger
// Cualquier elemento que lo cierre.
export const DialogClose = DialogPrimitive.Close

// Panel del diálogo con velo, portal y botón de cerrar.
export function DialogContent({ className, children, ...props }: ComponentProps<typeof DialogPrimitive.Content>) {
  // Portal: el diálogo vive al final de <body> y no lo recorta ningún contenedor.
  return (
    // Portal de Radix.
    <DialogPrimitive.Portal>
      {/* Velo que tapa la página. */}
      <DialogPrimitive.Overlay data-slot="dialog-overlay" className="fixed inset-0 z-50 bg-(--ds-dialog-overlay)" />
      {/* Panel con role="dialog" y aria-modal. */}
      <DialogPrimitive.Content
        // Marca de depuración.
        data-slot="dialog-content"
        // Clases.
        className={cn(
          // Centrado en la pantalla.
          'fixed left-1/2 top-1/2 z-50 grid w-[calc(100%-2rem)] max-w-(--ds-dialog-max-width) -translate-x-1/2 -translate-y-1/2 gap-4',
          // Superficie.
          'rounded-(--ds-dialog-radius) border border-border bg-surface p-6 text-fg shadow-raised',
          // Sin anillo propio: el foco lo muestran los controles de dentro.
          'outline-none',
          // Clases del consumidor.
          className,
        // Cierre de cn.
        )}
        // Resto de props.
        {...props}
      // Cierre de la apertura.
      >
        {/* Contenido del consumidor. */}
        {children}
        {/* Botón de cerrar con nombre accesible. */}
        <DialogPrimitive.Close
          // Clases: esquina superior derecha y foco visible.
          className="absolute right-4 top-4 rounded-[0.25rem] p-1 text-fg-muted hover:bg-hover hover:text-fg outline-none focus-visible:ring-2 focus-visible:ring-focus"
          // Nombre que anuncia el lector de pantalla.
          aria-label="Cerrar"
        // Cierre de la apertura.
        >
          {/* Icono decorativo. */}
          <IconX className="size-4" />
        {/* Cierre del botón. */}
        </DialogPrimitive.Close>
      {/* Cierre del panel. */}
      </DialogPrimitive.Content>
    {/* Cierre del portal. */}
    </DialogPrimitive.Portal>
  // Cierre del return.
  )
// Cierre de DialogContent.
}

// Cabecera: título y descripción.
export function DialogHeader({ className, ...props }: ComponentProps<'div'>) {
  // Columna con separación y hueco para el botón de cerrar.
  return <div data-slot="dialog-header" className={cn('grid gap-1.5 pr-8', className)} {...props} />
// Cierre de DialogHeader.
}

// Pie: acciones.
export function DialogFooter({ className, ...props }: ComponentProps<'div'>) {
  // En móvil apila; en pantallas medianas alinea a la derecha.
  return <div data-slot="dialog-footer" className={cn('flex flex-col-reverse gap-2 sm:flex-row sm:justify-end', className)} {...props} />
// Cierre de DialogFooter.
}

// Título: Radix lo enlaza con aria-labelledby. Es obligatorio para la accesibilidad.
export function DialogTitle({ className, ...props }: ComponentProps<typeof DialogPrimitive.Title>) {
  // Título del diálogo.
  return <DialogPrimitive.Title className={cn('text-lg font-semibold', className)} {...props} />
// Cierre de DialogTitle.
}

// Descripción: Radix la enlaza con aria-describedby.
export function DialogDescription({ className, ...props }: ComponentProps<typeof DialogPrimitive.Description>) {
  // Texto secundario.
  return <DialogPrimitive.Description className={cn('text-sm text-fg-muted', className)} {...props} />
// Cierre de DialogDescription.
}
