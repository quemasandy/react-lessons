import type { Property } from "./property";

export function filterProperties(
  properties: Property[],
  search: string,
  onlyAvailable: boolean,
): Property[] {
  const normalizedSearch = search.trim().toLowerCase();

  return properties.filter((property) => {
    const matchesAvailability = !onlyAvailable || property.available;

    const matchesSearch = property.city
      .toLowerCase()
      .includes(normalizedSearch);

    return matchesAvailability && matchesSearch;
  });
}
