import Link from "next/link";

export default function Portada() {
  return (
    <main className="pila">
      <h1>Elige un plan y empieza hoy</h1>
      <p className="suave">
        Un checkout de suscripciones de ejemplo, hecho con Next.js para aprender
        full stack. Ningún pago es real.
      </p>
      <p>
        <Link href="/planes" className="boton">
          Ver los planes
        </Link>
      </p>
    </main>
  );
}
