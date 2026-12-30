import type { Property } from "./property";

type PropertyCardProps = Omit<Property, "id"> & {
  isFavorite: boolean;
  onToggleFavorite: () => void;
};

function PropertyCard({
  title,
  city,
  price,
  available,
  isFavorite,
  onToggleFavorite,
}: PropertyCardProps) {
  return (
    <article>
      <h2>{title}</h2>
      <p>{city}</p>
      <p>${price} por noche</p>

      <p>{available ? "Disponible" : "Reservado"}</p>

      <button onClick={onToggleFavorite}>{isFavorite ? "❤️" : "🤍"}</button>
    </article>
  );
}

export default PropertyCard;
