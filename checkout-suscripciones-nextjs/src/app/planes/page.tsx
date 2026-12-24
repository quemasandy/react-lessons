import type { Metadata } from "next";
import { planes } from "@/data/planes";
import { TarjetaPlan } from "./TarjetaPlan";
import styles from "./planes.module.css";

export const metadata: Metadata = { title: "Planes" };

// La carpeta app/planes/ con un page.tsx dentro se vuelve la ruta /planes.
// Es un componente de servidor: lee los datos directamente (aquí, un archivo
// local) sin useEffect ni fetch desde el navegador.
export default function PaginaPlanes() {
  return (
    <main>
      <h1>Planes</h1>
      <p className="suave">Precios mensuales en dólares. Cancela cuando quieras.</p>
      <ul className={styles.rejilla}>
        {planes.map((plan) => (
          <li key={plan.id}>
            <TarjetaPlan plan={plan} />
          </li>
        ))}
      </ul>
    </main>
  );
}
