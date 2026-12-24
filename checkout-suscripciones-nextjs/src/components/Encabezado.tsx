import Link from "next/link";
import styles from "./Encabezado.module.css";

// Componente de servidor (no tiene "use client"): se renderiza en el servidor
// y llega al navegador como HTML, sin JavaScript propio.
export function Encabezado() {
  return (
    <header className={styles.encabezado}>
      <nav className={styles.nav}>
        <Link href="/" className={styles.marca}>
          Suscripciones
        </Link>
        <div className={styles.enlaces}>
          <Link href="/planes">Planes</Link>
          <Link href="/cuenta">Mi cuenta</Link>
        </div>
      </nav>
    </header>
  );
}
