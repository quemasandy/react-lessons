// Tipos de props nativas.
import type { ComponentProps } from 'react'
// Unión de clases.
import { cn } from '../../lib/cn'

// Tabla: HTML semántico puro. Los lectores de pantalla ya saben navegarla; no hace falta ARIA extra.
export function Table({ className, ...props }: ComponentProps<'table'>) {
  // El contenedor permite desplazamiento horizontal en pantallas estrechas sin romper la página.
  return (
    // Contenedor con borde y desplazamiento.
    <div data-slot="table-container" className="relative w-full overflow-x-auto rounded-surface border border-border">
      {/* Tabla real. */}
      <table data-slot="table" className={cn('w-full caption-bottom text-sm', className)} {...props} />
    {/* Cierre del contenedor. */}
    </div>
  // Cierre del return.
  )
// Cierre de Table.
}

// Leyenda: da nombre a la tabla para el lector de pantalla.
export function TableCaption({ className, ...props }: ComponentProps<'caption'>) {
  // Texto atenuado debajo.
  return <caption data-slot="table-caption" className={cn('py-3 text-sm text-fg-muted', className)} {...props} />
// Cierre de TableCaption.
}

// Cabecera.
export function TableHeader({ className, ...props }: ComponentProps<'thead'>) {
  // Fondo sutil.
  return <thead data-slot="table-header" className={cn('bg-subtle', className)} {...props} />
// Cierre de TableHeader.
}

// Cuerpo.
export function TableBody({ className, ...props }: ComponentProps<'tbody'>) {
  // Sin borde en la última fila.
  return <tbody data-slot="table-body" className={cn('[&_tr:last-child]:border-0', className)} {...props} />
// Cierre de TableBody.
}

// Fila.
export function TableRow({ className, ...props }: ComponentProps<'tr'>) {
  // Borde inferior y hover; data-state="selected" la resalta.
  return <tr data-slot="table-row" className={cn('border-b border-border transition-colors hover:bg-hover data-[state=selected]:bg-accent-subtle', className)} {...props} />
// Cierre de TableRow.
}

// Celda de cabecera.
export function TableHead({ className, scope = 'col', ...props }: ComponentProps<'th'>) {
  // scope="col" indica que encabeza una columna.
  return <th data-slot="table-head" scope={scope} className={cn('h-10 px-3 text-left align-middle font-medium text-fg-muted', className)} {...props} />
// Cierre de TableHead.
}

// Celda de datos.
export function TableCell({ className, ...props }: ComponentProps<'td'>) {
  // Relleno y alineación.
  return <td data-slot="table-cell" className={cn('px-3 py-2.5 align-middle', className)} {...props} />
// Cierre de TableCell.
}
