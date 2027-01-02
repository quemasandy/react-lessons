import type { Property } from "./property";

const FAVORITES_KEY = "favorites";

export function saveFavorites(favorites: Property["id"][]) {
  localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites));
}

export function loadFavorites() {
  const storedFavorites = localStorage.getItem(FAVORITES_KEY);
  return storedFavorites ? JSON.parse(storedFavorites) : [];
}
