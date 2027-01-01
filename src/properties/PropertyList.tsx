import type { Property } from "./property";
import PropertyCard from "./PropertyCard";

type PropertyListProps = {
  properties: Property[];
  favorites: Property["id"][];
  onToggleFavorite: (id: Property["id"]) => void;
};

function PropertyList({
  properties,
  favorites,
  onToggleFavorite,
}: PropertyListProps) {
  if (properties.length === 0) {
    return (
      <section>
        <p>No encontramos alojamientos con esos criterios.</p>
      </section>
    );
  }

  return (
    <section className="properties-grid">
      {properties.map((property) => (
        <PropertyCard
          key={property.id}
          title={property.title}
          city={property.city}
          price={property.price}
          available={property.available}
          isFavorite={favorites.includes(property.id)}
          onToggleFavorite={() => onToggleFavorite(property.id)}
        />
      ))}
    </section>
  );
}

export default PropertyList;
