// Tipos de props.
import type { ComponentProps } from 'react'
// Unión de clases.
import { cn } from '../../lib/cn'
// Estado controlable.
import { useControllableState } from '../../lib/useControllableState'
// Receta del botón para reutilizar su aspecto.
import { buttonVariants } from '../Button/Button'

// Props: las del botón sin onChange, más el trío pressed / defaultPressed / onPressedChange.
type ToggleButtonProps = Omit<ComponentProps<'button'>, 'onChange'> & {
  // Controlado: el padre decide si está pulsado.
  pressed?: boolean
  // No controlado: valor inicial.
  defaultPressed?: boolean
  // Aviso de cada cambio.
  onPressedChange?: (pressed: boolean) => void
// Cierre del tipo.
}

// Botón de dos estados hecho a mano: un widget simple no necesita una primitiva externa.
export function ToggleButton({ pressed, defaultPressed = false, onPressedChange, onClick, className, ...props }: ToggleButtonProps) {
  // Un solo hook resuelve los dos modos.
  const [actual, setActual] = useControllableState({ value: pressed, defaultValue: defaultPressed, onChange: onPressedChange })
  // Botón nativo con aria-pressed: el lector anuncia «activado» o «desactivado».
  return (
    // Elemento nativo.
    <button
      // Nunca envía formularios.
      type="button"
      // Estado accesible.
      aria-pressed={actual}
      // Estado para estilos.
      data-state={actual ? 'on' : 'off'}
      // Alterna y respeta el onClick del consumidor.
      onClick={(evento) => {
        // Primero el del consumidor.
        onClick?.(evento)
        // Si no lo canceló, alterna.
        if (!evento.defaultPrevented) setActual(!actual)
      // Cierre del manejador.
      }}
      // Aspecto de botón secundario; pulsado, con fondo de marca suave.
      className={cn(buttonVariants({ variant: 'secondary' }), 'data-[state=on]:border-accent data-[state=on]:bg-accent-subtle data-[state=on]:text-accent-subtle-fg', className)}
      // Resto de props.
      {...props}
    // Cierre del elemento.
    />
  // Cierre del return.
  )
// Cierre de ToggleButton.
}
