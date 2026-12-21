import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface Favorites {
  ids: string[]
  toggle: (id: string) => void
}
export const useFavorites = create<Favorites>()(
  persist(
    (set) => ({
      ids: [],
      toggle: (id) =>
        set(({ ids }) => ({
          ids: ids.includes(id) ? ids.filter((item) => item !== id) : [...ids, id],
        })),
    }),
    { name: 'latitude-favorites-v1' },
  ),
)
