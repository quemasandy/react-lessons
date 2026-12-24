function App() {
  const title = 'Apartamento moderno'
  const city = 'Quito, Ecuador'
  const price = 75

  return (
    <main>
      <h1>Platzi Host</h1>

      <article>
        <h2>{title}</h2>
        <p>{city}</p>
        <p>${price} por noche</p>
      </article>
    </main>
  )
}

export default App