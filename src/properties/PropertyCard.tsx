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
    <article className="property-card">
      <h2>{title}</h2>
      <p>{city}</p>
      <p>${price} por noche</p>

      <p className={available ? "available" : "reserved"}>
        {available ? "Disponible" : "Reservado"}
      </p>

      <button
        type="button"
        className={`favorite ${isFavorite ? "favorite-active" : ""}`}
        onClick={onToggleFavorite}
        aria-label={`Favorito: ${title}`}
        aria-pressed={isFavorite}
      >
        {isFavorite ? "❤️" : "🤍"}
      </button>
    </article>
  );
}

export default PropertyCard;
