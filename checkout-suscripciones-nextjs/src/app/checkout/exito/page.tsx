import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Aviso } from "@/components/Aviso";
import { suscripcionPorSesionDePago } from "@/lib/suscripciones";
import { RefrescoAutomatico } from "./RefrescoAutomatico";

export const metadata: Metadata = { title: "Estado del pago" };

export default function PaginaExito({ searchParams }: PageProps<"/checkout/exito">) {
  return (
    <main className="pila" style={{ maxWidth: 560 }}>
      <Suspense fallback={<p className="suave">Revisando tu pago…</p>}>
        <EstadoDelPago searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function EstadoDelPago({ searchParams }: Pick<PageProps<"/checkout/exito">, "searchParams">) {
  const { sesion } = await searchParams;
  const datos = typeof sesion === "string" ? await suscripcionPorSesionDePago(sesion) : null;
  if (!datos) {
    return <Aviso tipo="error">No encontramos ese pago.</Aviso>;
  }

  const { suscripcion, plan, cliente } = datos;
  switch (suscripcion.estado) {
    case "activa":
      return (
        <>
          <h1>¡Listo, {cliente.nombre}!</h1>
          <Aviso tipo="exito">Tu plan {plan.nombre} está activo.</Aviso>
          <p>
            <Link href="/cuenta" className="boton">
              Ir a mi cuenta
            </Link>
          </p>
        </>
      );
    case "pendiente":
      return (
        <>
          <h1>Confirmando tu pago…</h1>
          <p className="suave">El proveedor de pagos nos está avisando. Esto tarda unos segundos.</p>
          <RefrescoAutomatico />
        </>
      );
    default:
      return (
        <>
          <h1>No se pudo completar el pago</h1>
          <Aviso tipo="error">Tu plan {plan.nombre} no quedó activo.</Aviso>
          <p>
            <Link href={`/checkout/${plan.id}`} className="boton">
              Intentar de nuevo
            </Link>
          </p>
        </>
      );
  }
}
