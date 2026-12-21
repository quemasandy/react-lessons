import { Button as ButtonPrimitive } from '@base-ui/react/button'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

// shadcn/ui Base Nova, con variantes visuales de Latitude Zero.
const buttonVariants = cva('button', {
  variants: {
    variant: { default: 'solid', outline: 'outline-btn', ghost: 'ghost', light: 'light-btn' },
    size: { default: '', small: 'compact', icon: 'icon' },
  },
  defaultVariants: { variant: 'default', size: 'default' },
})

export function Button({
  className,
  variant,
  size,
  ...props
}: ButtonPrimitive.Props & VariantProps<typeof buttonVariants>) {
  return (
    <ButtonPrimitive
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}
