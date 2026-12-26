import PropertyCard from './PropertyCard';

function PropertyList({ properties }) {
  return (
    <section>
      {properties.map(property => (
        <PropertyCard
          key={property.id}
          title={property.title}
          city={property.city}
          price={property.price}
          available={property.available}
        />
      ))}
    </section>
  );
}

export default PropertyList;