import PropertyCard from './components/PropertyCard';

function App() {
  return (
    <main>
      <h1>Platzi Host</h1>

      <PropertyCard
        title="Apartamento moderno"
        city="Quito"
        price={75}
        available={true}
      />

      <PropertyCard
        title="Casa de campo"
        city="Cuenca"
        price={120}
        available={false}
      />
    </main>
  );
}

export default App;