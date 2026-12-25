// Slot de Radix: pasa props al hijo sin añadir un elemento extra al DOM.
import { Slot } from '@radix-ui/react-slot'
// Contexto, ids únicos, efecto de layout y tipos de React.
import { createContext, use, useId, useLayoutEffect, useMemo, useState, type ComponentProps } from 'react'
// Unión de clases.
import { cn } from '../../lib/cn'

// Lo que comparten las piezas del campo: ids y si existen descripción y error.
type FieldContexto = {
  // Id del control, para que la etiqueta apunte a él con htmlFor.
  controlId: string
  // Id del texto de ayuda.
  descriptionId: string
  // Id del mensaje de error.
  errorId: string
  // Si el campo es inválido.
  invalid: boolean
  // Si hay una descripción montada.
  hasDescription: boolean
  // Si hay un error montado.
  hasError: boolean
  // Registra o quita la descripción.
  setHasDescription: (v: boolean) => void
  // Registra o quita el error.
  setHasError: (v: boolean) => void
// Cierre del tipo.
}

// Contexto del campo; null fuera de un <Field>.
const Contexto = createContext<FieldContexto | null>(null)

// Lee el contexto y explica el error si se usa una pieza fuera de su raíz.
function useField(pieza: string) {
  // `use` de React 19 lee el contexto (también se puede llamar dentro de condicionales).
  const ctx = use(Contexto)
  // Mensaje claro para quien consume el sistema.
  if (!ctx) throw new Error(`<${pieza}> debe ir dentro de <Field>.`)
  // Devuelve el contexto.
  return ctx
// Cierre de useField.
}

// Props de la raíz.
type FieldProps = ComponentProps<'div'> & {
  // Marca el campo como inválido: el control recibe aria-invalid.
  invalid?: boolean
// Cierre del tipo.
}

// Raíz del componente compuesto: genera los ids y los reparte por contexto.
export function Field({ invalid = false, className, ...props }: FieldProps) {
  // Base de ids estable entre servidor y cliente.
  const id = useId()
  // Estado de registro de la descripción.
  const [hasDescription, setHasDescription] = useState(false)
  // Estado de registro del error.
  const [hasError, setHasError] = useState(false)
  // Valor del contexto memorizado para no re-renderizar a los hijos sin necesidad.
  const valor = useMemo(
    // Objeto con todo lo que necesitan las piezas.
    () => ({ controlId: `${id}-control`, descriptionId: `${id}-description`, errorId: `${id}-error`, invalid, hasDescription, hasError, setHasDescription, setHasError }),
    // Dependencias.
    [id, invalid, hasDescription, hasError],
  // Cierre de useMemo.
  )
  // Proveedor y contenedor con separación vertical.
  return (
    // Proveedor del contexto.
    <Contexto value={valor}>
      {/* Contenedor del campo. */}
      <div data-slot="field" className={cn('grid gap-1.5', className)} {...props} />
    {/* Cierre del proveedor. */}
    </Contexto>
  // Cierre del return.
  )
// Cierre de Field.
}

// Etiqueta asociada al control.
export function FieldLabel({ className, ...props }: ComponentProps<'label'>) {
  // Lee el id del control.
  const { controlId } = useField('FieldLabel')
  // <label> con htmlFor: pulsar la etiqueta enfoca el control y el lector de pantalla la anuncia.
  return <label htmlFor={controlId} className={cn('text-sm font-medium text-fg', className)} {...props} />
// Cierre de FieldLabel.
}

// Envuelve el control (Input, SelectTrigger, Checkbox…) y le inyecta id y atributos ARIA.
export function FieldControl(props: ComponentProps<typeof Slot>) {
  // Lee ids y estado.
  const { controlId, descriptionId, errorId, invalid, hasDescription, hasError } = useField('FieldControl')
  // Solo enlaza los textos que existen, para que el lector no busque ids vacíos.
  const describedBy = [hasDescription && descriptionId, hasError && errorId].filter(Boolean).join(' ') || undefined
  // Slot mezcla estas props con las del hijo.
  return <Slot id={controlId} aria-describedby={describedBy} aria-invalid={invalid || undefined} {...props} />
// Cierre de FieldControl.
}

// Texto de ayuda.
export function FieldDescription({ className, ...props }: ComponentProps<'p'>) {
  // Lee el id y el registro.
  const { descriptionId, setHasDescription } = useField('FieldDescription')
  // Se registra al montarse y se quita al desmontarse; layout para que el atributo esté antes de pintar.
  useLayoutEffect(() => {
    // Avisa que existe.
    setHasDescription(true)
    // Limpieza al desmontar.
    return () => setHasDescription(false)
  // Solo depende del registrador.
  }, [setHasDescription])
  // Párrafo con el id que referencia aria-describedby.
  return <p id={descriptionId} className={cn('text-sm text-fg-muted', className)} {...props} />
// Cierre de FieldDescription.
}

// Mensaje de error.
export function FieldError({ className, ...props }: ComponentProps<'p'>) {
  // Lee el id y el registro.
  const { errorId, setHasError } = useField('FieldError')
  // Mismo patrón de registro que la descripción.
  useLayoutEffect(() => {
    // Avisa que existe.
    setHasError(true)
    // Limpieza al desmontar.
    return () => setHasError(false)
  // Solo depende del registrador.
  }, [setHasError])
  // aria-live="polite" anuncia el error cuando aparece sin interrumpir lo que se está leyendo.
  return <p id={errorId} aria-live="polite" className={cn('text-sm text-danger-fg', className)} {...props} />
// Cierre de FieldError.
}
