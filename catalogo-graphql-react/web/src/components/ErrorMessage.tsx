// Bloque de error reutilizable.

// Tipo del error ya traducido.
import type { UiError } from '../lib/errors';

// Props: el error y, opcionalmente, un botón de reintento.
type ErrorMessageProps = { error: UiError; onRetry?: () => void };

// Muestra el mensaje con role="alert" para que los lectores de pantalla lo anuncien.
export function ErrorMessage({ error, onRetry }: ErrorMessageProps) {
  // Contenido del aviso.
  return (
    // Contenedor con rol de alerta.
    <div className="alert" role="alert">
      {/* Mensaje principal. */}
      <p>{error.message}</p>
      {/* Botón opcional para repetir la operación. */}
      {onRetry && (
        // Al pulsar, se vuelve a intentar.
        <button type="button" className="button secondary" onClick={onRetry}>
          {/* Texto visible. */}
          Reintentar
        {/* Cierra <button>. */}
        </button>
      // Cierra la expresión de JSX.
      )}
    {/* Cierra <div>. */}
    </div>
  // Cierra el paréntesis.
  );
} // Cierra el bloque.
