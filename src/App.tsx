import { useState, useEffect } from "react";
import SearchBar from "./components/SearchBar";
import PropertyList from "./properties/PropertyList";
import type { Property } from "./properties/property";
import { filterProperties } from "./properties/filterProperties";
import { toggleFavorite } from "./properties/toggleFavorite";
import Header from "./layout/Header";
import Hero from "./components/Hero";

function App() {
  const [search, setSearch] = useState("");
  const [onlyAvailable, setOnlyAvailable] = useState(false);
  const [favorites, setFavorites] = useState<Property["id"][]>(() => {
    const storedFavorites = localStorage.getItem("favorites");
    return storedFavorites ? JSON.parse(storedFavorites) : [];
  });
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    document.title = `Platzi Host | ${favorites.length} favoritos`;
  }, [favorites.length]);

  useEffect(() => {
    localStorage.setItem("favorites", JSON.stringify(favorites));
  }, [favorites]);

  useEffect(() => {
    const controller = new AbortController();

    async function fetchProperties() {
      try {
        const response = await fetch("/properties.json", {
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error("Error al cargar alojamientos");
        }

        const data: Property[] = await response.json();

        setProperties(data);
      } catch (error) {
        if (error instanceof Error && error.name !== "AbortError") {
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
      console.log("controller abort");
      controller.abort();
    };
  }, []);

  const filteredProperties = filterProperties(
    properties,
    search,
    onlyAvailable,
  );

  function handleToggleFavorite(id: Property["id"]) {
    setFavorites((previous) => toggleFavorite(previous, id));
  }

  return (
    <>
      <Header />

      <main>
        <Hero
          title="Encuentra tu próximo alojamiento"
          description="Explora apartamentos, casas y cabañas."
        />

        <SearchBar onSearch={setSearch} placeholder="Buscar por ciudad..." />

        <button onClick={() => setOnlyAvailable(!onlyAvailable)}>
          {onlyAvailable ? "Mostrar todos" : "Mostrar disponibles"}
        </button>

        <p>Favoritos: {favorites.length}</p>

        {loading && <p>Cargando alojamientos...</p>}

        {!loading && error && <p>Error: {error}</p>}

        {!loading && !error && (
          <PropertyList
            properties={filteredProperties}
            favorites={favorites}
            onToggleFavorite={handleToggleFavorite}
          />
        )}
      </main>
    </>
  );
}

export default App;
