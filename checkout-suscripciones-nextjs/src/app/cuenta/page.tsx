import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { Aviso } from "@/components/Aviso";
import { buscarPlan, formatearPrecio, planes } from "@/data/planes";
import type { Suscripcion } from "@/lib/db";
import { clienteActual } from "@/lib/sesion";
import { suscripcionVigenteDe } from "@/lib/suscripciones";
import { salir } from "./acciones";
import { Cancelacion } from "./Cancelacion";
import { CambiarPlan } from "./CambiarPlan";
import styles from "./cuenta.module.css";

export const metadata: Metadata = { title: "Mi cuenta" };

const nombreEstado: Record<Suscripcion["estado"], string> = {
  pendiente: "Pago pendiente",
  activa: "Activa",
  pago_fallido: "Pago fallido",
  cancelada: "Cancelada",
};

const fecha = (iso?: string) =>
  iso ? new Intl.DateTimeFormat("es-EC", { dateStyle: "long" }).format(new Date(iso)) : "—";

// El título sale en el HTML estático; lo que depende de la cookie del
// cliente se renderiza por petición dentro de <Suspense>.
export default function PaginaCuenta() {
  return (
    <main className="pila" style={{ maxWidth: 640 }}>
      <h1>Mi cuenta</h1>
      <Suspense fallback={<p className="suave">Cargando tu cuenta…</p>}>
        <PanelCuenta />
      </Suspense>
    </main>
  );
}

async function PanelCuenta() {
  const cliente = await clienteActual();
  if (!cliente) redirect("/cuenta/ingresar");
  const suscripcion = await suscripcionVigenteDe(cliente.id);

  return (
    <>
      <p className="suave">
        {cliente.nombre} · {cliente.correo}
      </p>
      {!suscripcion || suscripcion.estado === "cancelada" ? (
        <SinPlan cancelada={suscripcion?.estado === "cancelada"} />
      ) : (
        <ConPlan suscripcion={suscripcion} />
      )}
      <form action={salir}>
        <button type="submit" className="boton boton-secundario">
          Cerrar sesión
        </button>
      </form>
    </>
  );
}

function SinPlan({ cancelada }: { cancelada: boolean }) {
  return (
    <div className="tarjeta pila">
      <p>{cancelada ? "Tu plan está cancelado." : "Todavía no tienes un plan."}</p>
      <p>
        <Link href="/planes" className="boton">
          Ver los planes
        </Link>
      </p>
    </div>
  );
}

function ConPlan({ suscripcion }: { suscripcion: Suscripcion }) {
  const plan = buscarPlan(suscripcion.planId)!;
  return (
    <>
      <section className="tarjeta pila">
        <h2>Tu plan</h2>
        <dl className={styles.resumen}>
          <dt>Plan</dt>
          <dd>
            {plan.nombre} · {formatearPrecio(plan.precioMensualCentavos, plan.moneda)} / mes
          </dd>
          <dt>Estado</dt>
          <dd>{nombreEstado[suscripcion.estado]}</dd>
          <dt>{suscripcion.cancelarAlFinalDelPeriodo ? "Termina el" : "Se renueva el"}</dt>
          <dd>{fecha(suscripcion.periodoTerminaEn)}</dd>
        </dl>
      </section>
      {suscripcion.estado === "pago_fallido" ? (
        <Aviso tipo="error">
          El último pago falló. <Link href={`/checkout/${plan.id}`}>Vuelve a pagar</Link> para reactivar tu
          plan.
        </Aviso>
      ) : (
        <>
          <CambiarPlan planActual={plan.id} planes={planes} />
          <Cancelacion
            programada={suscripcion.cancelarAlFinalDelPeriodo}
            fechaFin={fecha(suscripcion.periodoTerminaEn)}
          />
        </>
      )}
    </>
  );
}
