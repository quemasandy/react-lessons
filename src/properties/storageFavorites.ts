import type { Property } from "./property";

const FAVORITES_KEY = "favorites";

export function saveFavorites(favorites: Property["id"][]): boolean {
  try {
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites));
    return true;
  } catch {
    return false;
  }
}

export function loadFavorites(): Property["id"][] {
  try {
    const storedFavorites = localStorage.getItem("favorites");

    if (!storedFavorites) {
      return [];
    }

    const parsed: unknown = JSON.parse(storedFavorites);

    if (Array.isArray(parsed) && parsed.every((id) => typeof id === "number")) {
      return parsed;
    }

    return [];
  } catch {
    return [];
  }
}
