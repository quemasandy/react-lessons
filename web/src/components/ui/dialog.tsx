import { Dialog as Primitive } from '@base-ui/react/dialog'
import { X } from 'lucide-react'
import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

// Adaptación del Dialog de shadcn/ui. Base UI gestiona foco, Escape y
// restauración del foco. El portal evita recortes por overflow de los padres.
export function Dialog({
  title,
  children,
  onClose,
  className,
}: {
  title: string
  children: ReactNode
  onClose: () => void
  className?: string
}) {
  return (
    <Primitive.Root
      open
      onOpenChange={(open) => {
        if (!open) onClose()
      }}
    >
      <Primitive.Portal>
        <Primitive.Backdrop className="backdrop" />
        <Primitive.Popup className={cn('dialog', className)}>
          <div className="flex items-center justify-between gap-4 mb-6">
            <Primitive.Title className="subhead">{title}</Primitive.Title>
            <Primitive.Close aria-label="Close" className="icon">
              <X />
            </Primitive.Close>
          </div>
          {children}
        </Primitive.Popup>
      </Primitive.Portal>
    </Primitive.Root>
  )
}
