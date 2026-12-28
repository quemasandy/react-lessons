export function filterProperties(
  properties,
  search,
  onlyAvailable
) {
  const normalizedSearch = search.trim().toLowerCase();

  return properties.filter(property => {
    const matchesAvailability =
      !onlyAvailable || property.available;

    const matchesSearch = property.city
      .toLowerCase()
      .includes(normalizedSearch);

    return matchesAvailability && matchesSearch;
  });
}