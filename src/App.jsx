import PropertyCard from './components/PropertyCard';

function App() {
  return (
    <main>
      <h1>Platzi Host</h1>

      <PropertyCard 
      title="Apartamento moderno" 
      city="Quito" 
      price={10}
      />
      <PropertyCard 
      title="Casa de campo" 
      city="Cuenca" 
      price={20}
      />
      <PropertyCard 
      title="Cabaña en la montaña" 
      city="Machala" 
      price={30}
      />
      <PropertyCard 
      title="Hacienda de café" 
      city="Loja" 
      price={40}
      />
    </main>
  );
}

export default App;