import PropertyCard from './PropertyCard';

function PropertyList({
  properties,
  favorites,
  onToggleFavorite
}) {
  return (
    <section>
      {properties.map(property => (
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