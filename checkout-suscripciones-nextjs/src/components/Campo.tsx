import type { InputHTMLAttributes } from "react";
import styles from "./Campo.module.css";

type Props = InputHTMLAttributes<HTMLInputElement> & {
  etiqueta: string;
  name: string;
  error?: string;
  ayuda?: string;
};

// Un campo de formulario accesible: la etiqueta está ligada al input y el
// mensaje de error se anuncia a los lectores de pantalla con aria-describedby.
export function Campo({ etiqueta, name, error, ayuda, id, ...resto }: Props) {
  const idCampo = id ?? `campo-${name}`;
  const idError = `${idCampo}-error`;
  const idAyuda = `${idCampo}-ayuda`;
  return (
    <div className={styles.campo}>
      <label htmlFor={idCampo}>{etiqueta}</label>
      <input
        id={idCampo}
        name={name}
        aria-invalid={error ? true : undefined}
        aria-describedby={[error && idError, ayuda && idAyuda].filter(Boolean).join(" ") || undefined}
        {...resto}
      />
      {ayuda && (
        <small id={idAyuda} className="suave">
          {ayuda}
        </small>
      )}
      {error && (
        <small id={idError} className={styles.error}>
          {error}
        </small>
      )}
    </div>
  );
}
