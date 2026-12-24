function PropertyCard({ title, city, price, available }) {
  return (
    <article>
      <h2>{title}</h2>
      <p>{city}</p>
      <p>${price} por noche</p>
      <p>
        {available ? "Disponible" : "Reservado"}
      </p>
    </article>
  );
}

export default PropertyCard;