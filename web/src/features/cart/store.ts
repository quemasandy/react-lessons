import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { lineKey, type Line } from './pricing'

interface CartState {
  lines: Line[]
  coupon: boolean
  add: (item: Line) => void
  update: (key: string, quantity: number) => void
  apply: (enabled: boolean) => void
  clear: () => void
}
export const useCart = create<CartState>()(
  persist(
    (set) => ({
      lines: [],
      coupon: false,
      add: (item) =>
        set(({ lines }) => {
          const key = lineKey(item)
          const exists = lines.some((line) => lineKey(line) === key)
          // React y Zustand comparan referencias. Sustituir solo la línea editada
          // mantiene estables las demás y evita mutar el snapshot anterior.
          return {
            lines: exists
              ? lines.map((line) =>
                  lineKey(line) === key
                    ? { ...line, quantity: line.quantity + item.quantity }
                    : line,
                )
              : [...lines, item],
          }
        }),
      update: (key, quantity) =>
        set(({ lines }) => ({
          lines: lines.flatMap((line) =>
            lineKey(line) !== key ? [line] : quantity > 0 ? [{ ...line, quantity }] : [],
          ),
        })),
      apply: (coupon) => set({ coupon }),
      clear: () => set({ lines: [], coupon: false }),
    }),
    { name: 'latitude-cart-v1' },
  ),
)
