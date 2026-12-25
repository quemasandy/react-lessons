// Tipo de las props de un SVG para aceptar className, tamaño, etc.
import type { ComponentProps } from 'react'

// Iconos decorativos: aria-hidden para que el lector de pantalla lea el texto del control y no el dibujo.
// Marca de verificación (casilla y opción seleccionada).
export function IconCheck(props: ComponentProps<'svg'>) {
  // SVG de 16×16 que hereda el color del texto.
  return (
    // Contenedor del icono.
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden="true" {...props}>
      {/* Trazo de la marca. */}
      <path d="M3.5 8.5l3 3 6-7" strokeLinecap="round" strokeLinejoin="round" />
    {/* Cierre del SVG. */}
    </svg>
  // Cierre del return.
  )
// Cierre de IconCheck.
}

// Flecha hacia abajo (disparador del selector).
export function IconChevronDown(props: ComponentProps<'svg'>) {
  // SVG de 16×16.
  return (
    // Contenedor del icono.
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden="true" {...props}>
      {/* Trazo de la flecha. */}
      <path d="M4 6l4 4 4-4" strokeLinecap="round" strokeLinejoin="round" />
    {/* Cierre del SVG. */}
    </svg>
  // Cierre del return.
  )
// Cierre de IconChevronDown.
}

// Equis de cerrar (diálogo y avisos).
export function IconX(props: ComponentProps<'svg'>) {
  // SVG de 16×16.
  return (
    // Contenedor del icono.
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden="true" {...props}>
      {/* Dos diagonales cruzadas. */}
      <path d="M4 4l8 8M12 4l-8 8" strokeLinecap="round" />
    {/* Cierre del SVG. */}
    </svg>
  // Cierre del return.
  )
// Cierre de IconX.
}
