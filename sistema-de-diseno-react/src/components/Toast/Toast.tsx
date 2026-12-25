// Primitiva de Radix: región aria-live, pausa al pasar el puntero, deslizar para cerrar y atajo F8.
import * as ToastPrimitive from '@radix-ui/react-toast'
// cva para los tonos.
import { cva, type VariantProps } from 'class-variance-authority'
// Hooks y tipos de React.
import { createContext, use, useCallback, useState, type ReactNode } from 'react'
// Icono de cerrar.
import { IconX } from '../icons/icons'

// Receta por tono.
const toastVariants = cva(
  // Base: tarjeta flotante.
  'grid grid-cols-[1fr_auto] items-start gap-x-3 gap-y-1 rounded-surface border p-4 shadow-raised',
  // Variantes.
  {
    // Ejes.
    variants: {
      // Tono.
      tone: {
        // Neutro.
        neutral: 'border-border bg-surface text-fg',
        // Éxito.
        success: 'border-success-fg bg-success-subtle text-success-subtle-fg',
        // Error.
        danger: 'border-danger-fg bg-danger-subtle text-danger-subtle-fg',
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

// Lo que se pasa al llamar toast().
export type ToastOpciones = VariantProps<typeof toastVariants> & {
  // Título corto.
  title: string
  // Detalle opcional.
  description?: string
  // Milisegundos visible (por defecto 5000).
  duration?: number
// Cierre del tipo.
}

// Un aviso en la cola, con id.
type ToastEnCola = ToastOpciones & { id: number }

// Contexto con la función para mostrar avisos.
const Contexto = createContext<((opciones: ToastOpciones) => void) | null>(null)

// API imperativa: const toast = useToast(); toast({ title: 'Guardado' }).
export function useToast() {
  // Lee la función del proveedor.
  const toast = use(Contexto)
  // Error claro si falta el proveedor.
  if (!toast) throw new Error('useToast debe usarse dentro de <ToastProvider>.')
  // Devuelve la función.
  return toast
// Cierre de useToast.
}

// Contador simple para los ids.
let siguienteId = 0

// Proveedor: guarda la cola y pinta los avisos en una región accesible.
export function ToastProvider({ children, label = 'Notificaciones' }: { children: ReactNode; label?: string }) {
  // Cola de avisos visibles.
  const [cola, setCola] = useState<ToastEnCola[]>([])
  // Añade un aviso.
  const toast = useCallback((opciones: ToastOpciones) => setCola((actual) => [...actual, { ...opciones, id: ++siguienteId }]), [])
  // Quita un aviso por id.
  const quitar = useCallback((id: number) => setCola((actual) => actual.filter((t) => t.id !== id)), [])
  // Proveedor de Radix + el nuestro.
  return (
    // label nombra la región para el lector de pantalla.
    <ToastPrimitive.Provider label={label} swipeDirection="right">
      {/* Nuestro contexto con la función toast. */}
      <Contexto value={toast}>
        {/* La aplicación. */}
        {children}
        {/* Cada aviso de la cola. */}
        {cola.map(({ id, title, description, tone, duration }) => (
          // Aviso de Radix; al cerrarse lo quitamos de la cola.
          <ToastPrimitive.Root
            // Clave estable.
            key={id}
            // Tiempo visible.
            duration={duration ?? 5000}
            // Los errores interrumpen al lector (assertive); el resto espera su turno (polite).
            type={tone === 'danger' ? 'foreground' : 'background'}
            // Al cerrarse, sale de la cola.
            onOpenChange={(abierto) => !abierto && quitar(id)}
            // Clases por tono.
            className={toastVariants({ tone })}
          // Cierre de la apertura.
          >
            {/* Título. */}
            <ToastPrimitive.Title className="text-sm font-semibold">{title}</ToastPrimitive.Title>
            {/* Botón de cerrar en la segunda columna. */}
            <ToastPrimitive.Close aria-label="Cerrar notificación" className="row-span-2 rounded-[0.25rem] p-1 opacity-70 hover:opacity-100 outline-none focus-visible:ring-2 focus-visible:ring-focus">
              {/* Icono. */}
              <IconX className="size-4" />
            {/* Cierre del botón. */}
            </ToastPrimitive.Close>
            {/* Descripción opcional. */}
            {description && <ToastPrimitive.Description className="text-sm opacity-90">{description}</ToastPrimitive.Description>}
          {/* Cierre del aviso. */}
          </ToastPrimitive.Root>
        // Cierre del map.
        ))}
        {/* Región fija donde aparecen; F8 lleva el foco aquí. */}
        <ToastPrimitive.Viewport className="fixed bottom-0 right-0 z-[100] m-0 flex w-full max-w-sm list-none flex-col gap-2 p-4 outline-none" />
      {/* Cierre de nuestro contexto. */}
      </Contexto>
    {/* Cierre del proveedor de Radix. */}
    </ToastPrimitive.Provider>
  // Cierre del return.
  )
// Cierre de ToastProvider.
}
