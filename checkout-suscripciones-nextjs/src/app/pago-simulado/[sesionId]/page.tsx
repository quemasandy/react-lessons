import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { formatearPrecio } from "@/data/planes";
import { obtenerSesionSimulada } from "@/lib/pagos/simulado";
import { FormularioTarjeta } from "./FormularioTarjeta";

export const metadata: Metadata = { title: "Pago de prueba" };

// Esta página hace de la "página de pago alojada" del proveedor.
// El id de la sesión solo se conoce en tiempo de petición, así que la parte
// que lo usa va dentro de <Suspense>: el resto de la página sale al instante.
export default function PaginaPagoSimulado({ params }: PageProps<"/pago-simulado/[sesionId]">) {
  return (
    <main className="pila" style={{ maxWidth: 520 }}>
      <p className="suave">Pasarela simulada · modo de prueba</p>
      <h1>Pago con tarjeta</h1>
      <Suspense fallback={<p className="suave">Cargando la sesión de pago…</p>}>
        <Sesion params={params} />
      </Suspense>
      <div className="tarjeta suave">
        <p>Tarjetas de prueba (cualquier titular, vencimiento futuro y CVC):</p>
        <ul style={{ paddingLeft: "1.1rem" }}>
          <li>4242 4242 4242 4242: pago aprobado</li>
          <li>4000 0000 0000 0002: pago rechazado</li>
        </ul>
      </div>
    </main>
  );
}

async function Sesion({ params }: Pick<PageProps<"/pago-simulado/[sesionId]">, "params">) {
  const { sesionId } = await params;
  const datos = await obtenerSesionSimulada(sesionId);
  if (!datos) notFound();
  const monto = formatearPrecio(datos.sesion.montoCentavos, datos.plan.moneda);

  if (datos.sesion.estado === "pagada") {
    return <p>Esta sesión ya fue pagada.</p>;
  }
  return (
    <>
      <p>
        Plan {datos.plan.nombre}: <strong>{monto}</strong> al mes.
      </p>
      <FormularioTarjeta sesionId={datos.sesion.id} monto={monto} />
    </>
  );
}
