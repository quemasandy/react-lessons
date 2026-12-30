import type { Property } from "./property";

export function toggleFavorite(
  favorites: Property["id"][],
  id: Property["id"],
): Property["id"][] {
  if (favorites.includes(id)) {
    return favorites.filter((item) => item !== id);
  }

  return [...favorites, id];
}
