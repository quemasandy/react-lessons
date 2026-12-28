import { useState, useEffect } from 'react';
import SearchBar from './components/SearchBar';
import PropertyList from './components/PropertyList';

function App() {
  const [search, setSearch] = useState("");
  const [onlyAvailable, setOnlyAvailable] = useState(false);
  const [favorites, setFavorites] = useState(() => {
    const storedFavorites = localStorage.getItem("favorites");
    return storedFavorites ? JSON.parse(storedFavorites): [];
  });
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    document.title = `Platzi Host | ${favorites.length} favoritos`;
  }, [favorites.length]);

  useEffect(() => {
    localStorage.setItem(
      "favorites",
      JSON.stringify(favorites)
    );
  }, [favorites]);

  useEffect(() => {
    const controller = new AbortController();

    async function fetchProperties() {
      try {
        const response = await fetch('/properties.json', {
          signal: controller.signal
        });

        if (!response.ok) {
          throw new Error('Error al cargar alojamientos');
        }

        const data = await response.json();

        setProperties(data);
      } catch (error) {
        if (error.name !== 'AbortError') {
          setError(error.message);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchProperties();

    return () => {
      console.log('controller abort')
      controller.abort();
    };
  }, []);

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
        placeholder="Buscar por ciudad..."
      />

      <button onClick={() => setOnlyAvailable(!onlyAvailable)}>
        {onlyAvailable
          ? "Mostrar todos"
          : "Mostrar disponibles"}
      </button>

      <p>Favoritos: {favorites.length}</p>

      {loading && <>Loading...</>}

      {error && <>Error: {error}</>}

      <PropertyList
        properties={filteredProperties}
        favorites={favorites}
        onToggleFavorite={toggleFavorite}
      />
    </main>
  );
}

export default App;