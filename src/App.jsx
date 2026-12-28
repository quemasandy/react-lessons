import { useState, useEffect } from 'react';
import SearchBar from './components/SearchBar';
import PropertyList from './components/PropertyList';
import { properties } from './data/properties';

function App() {
  const [search, setSearch] = useState("");
  const [onlyAvailable, setOnlyAvailable] = useState(false);
  const [favorites, setFavorites] = useState(() => {
    const storedFavorites = localStorage.getItem("favorites");
    console.log('storedFavorites:', storedFavorites)
    return storedFavorites ? JSON.parse(storedFavorites): [];
  });

  useEffect(() => {
    document.title = `Platzi Host | ${favorites.length} favoritos`;
  }, [favorites.length]);

  useEffect(() => {
    console.log('favorites:', favorites)
    localStorage.setItem(
      "favorites",
      JSON.stringify(favorites)
    );
  }, [favorites]);

  const filteredProperties = properties.filter(property => {
    const matchesAvailability =
      !onlyAvailable || property.available;

    const matchesSearch = property.city
      .toLowerCase()
      .includes(search.toLowerCase());

    return matchesAvailability && matchesSearch;
  });

  function toggleFavorite(id) {
    setFavorites(previous => {
      if (previous.includes(id)) {
        return previous.filter(item => item !== id);
      }

      return [...previous, id];
    });
  }  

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

      <p>Favoritos: {favorites.length}</p>

      <PropertyList
        properties={filteredProperties}
        favorites={favorites}
        onToggleFavorite={toggleFavorite}
      />
    </main>
  );
}

export default App;