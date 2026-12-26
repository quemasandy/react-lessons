import { useState } from 'react';
import SearchBar from './components/SearchBar';
import PropertyList from './components/PropertyList';
import { properties } from './data/properties';

function App() {
  const [search, setSearch] = useState("");
  const [onlyAvailable, setOnlyAvailable] = useState(false);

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

      <SearchBar
        search={search}
        onSearch={setSearch}
      />

      <button onClick={() => setOnlyAvailable(!onlyAvailable)}>
        {onlyAvailable
          ? "Mostrar todos"
          : "Mostrar disponibles"}
      </button>

      <PropertyList properties={filteredProperties} />
    </main>
  );
}

export default App;