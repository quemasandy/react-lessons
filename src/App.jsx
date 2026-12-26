import { useState } from 'react';
import PropertyCard from './components/PropertyCard';
import { properties } from './data/properties';

function App() {
  const [onlyAvailable, setOnlyAvailable] = useState(false);
  const [search, setSearch] = useState("");

  const filteredProperties = properties.filter(property => {
    const matchesAvailability =
      !onlyAvailable || property.available;

    const matchesSearch = property.city
      .toLowerCase()
      .includes(search.toLowerCase());

    return matchesAvailability && matchesSearch;
  });

  return (
    <main>
      <h1>Platzi Host</h1>

      <input
        type="text"
        placeholder="Buscar por ciudad..."
        aria-label="Buscar por ciudad"
        value={search}
        onChange={(event) => setSearch(event.target.value)}
      />

      <button
        onClick={() => setOnlyAvailable(!onlyAvailable)}
      >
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