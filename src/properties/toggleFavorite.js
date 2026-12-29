export function toggleFavorite(favorites, id) {
  if (favorites.includes(id)) {
    return favorites.filter((item) => item !== id);
  }

  return [...favorites, id];
}
