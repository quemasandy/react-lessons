function PropertyCard({title, city, price}) {
  return (
    <article>
      <p>{"-".repeat(100)}</p>
      <h2>{title}</h2>
      <p>{city}</p>
      <p>{price}</p>
      <p>{"-".repeat(100)}</p>
    </article>
  );
}

export default PropertyCard;