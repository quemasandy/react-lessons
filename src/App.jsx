import { useState } from 'react';
import PropertyCard from './components/PropertyCard';
import { properties } from './data/properties';

function App() {
  const [onlyAvailable, setOnlyAvailable] = useState(false);

  const filteredProperties = properties.filter(
    property => !onlyAvailable || property.available
  );

  return (
    <main>
      <h1>Platzi Host</h1>

      <button onClick={() => setOnlyAvailable(!onlyAvailable)}>
        {onlyAvailable
          ? "Mostrar todos"
          : "Mostrar disponibles"}
      </button>

      {filteredProperties.map(property => (
        <PropertyCard
          key={property.id}
          title={property.title}
          city={property.city}
          price={property.price}
          available={property.available}
        />
      ))}
    </main>
  );
}

export default App;