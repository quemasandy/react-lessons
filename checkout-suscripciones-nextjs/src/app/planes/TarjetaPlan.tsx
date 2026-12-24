import Link from "next/link";
import { formatearPrecio, type Plan } from "@/data/planes";
import styles from "./planes.module.css";

// Un componente que recibe datos por props. Vive junto a la ruta que lo usa
// (colocación): los archivos que no se llaman page.tsx no crean rutas.
export function TarjetaPlan({ plan }: { plan: Plan }) {
  return (
    <article
      className={`tarjeta ${styles.plan} ${plan.destacado ? styles.destacado : ""}`}
    >
      {plan.destacado && <span className={styles.etiqueta}>Más elegido</span>}
      <h2>{plan.nombre}</h2>
      <p className="suave">{plan.descripcion}</p>
      <p className={styles.precio}>
        {formatearPrecio(plan.precioMensualCentavos, plan.moneda)}
        <span className="suave"> / mes</span>
      </p>
      <ul className={styles.caracteristicas}>
        {plan.caracteristicas.map((c) => (
          <li key={c}>{c}</li>
        ))}
      </ul>
      <Link
        href={`/checkout/${plan.id}`}
        className={`boton ${plan.destacado ? "" : "boton-secundario"}`}
      >
        Elegir {plan.nombre}
      </Link>
    </article>
  );
}
