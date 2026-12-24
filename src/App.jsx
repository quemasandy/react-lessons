import PropertyCard from './components/PropertyCard';
import { properties } from './data/properties';

function App() {
  return (
    <main>
      <h1>Platzi Host</h1>

      {properties.map((property) => (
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