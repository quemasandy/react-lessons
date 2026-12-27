function PropertyCard({
  title,
  city,
  price,
  available,
  isFavorite,
  onToggleFavorite
}) {
  return (
    <article>
      <h2>{title}</h2>
      <p>{city}</p>
      <p>${price} por noche</p>
      
      <p>
        {available ? "Disponible" : "Reservado"}
      </p>

      <button onClick={onToggleFavorite}>
        {isFavorite ? "❤️" : "🤍"}
      </button>
    </article>
  );
}

export default PropertyCard;