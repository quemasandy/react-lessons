"use client";

import { useActionState, useOptimistic } from "react";
import { Aviso } from "@/components/Aviso";
import { formatearPrecio, type Plan, type PlanId } from "@/data/planes";
import { cambiarPlan, type EstadoAccion } from "./acciones";
import styles from "./cuenta.module.css";

// useOptimistic muestra el plan elegido como "actual" en cuanto haces clic,
// antes de que el servidor responda. Si la acción falla, React vuelve solo
// al valor real que llega en props.
export function CambiarPlan({ planActual, planes }: { planActual: PlanId; planes: Plan[] }) {
  const [planMostrado, mostrarPlan] = useOptimistic(planActual);
  const [estado, accion, pendiente] = useActionState(async (anterior: EstadoAccion, formData: FormData) => {
    mostrarPlan(formData.get("planId") as PlanId);
    return cambiarPlan(anterior, formData);
  }, {});

  return (
    <section className="tarjeta pila">
      <h2>Cambiar de plan</h2>
      {estado.error && <Aviso tipo="error">{estado.error}</Aviso>}
      {estado.exito && !pendiente && <Aviso tipo="exito">{estado.exito}</Aviso>}
      <ul className={styles.opciones}>
        {planes.map((plan) => {
          const esActual = plan.id === planMostrado;
          return (
            <li key={plan.id} className={esActual ? styles.actual : undefined}>
              <span>
                <strong>{plan.nombre}</strong>{" "}
                <span className="suave">{formatearPrecio(plan.precioMensualCentavos, plan.moneda)} / mes</span>
              </span>
              {esActual ? (
                <span className="suave">{pendiente ? "Cambiando…" : "Tu plan"}</span>
              ) : (
                <form action={accion}>
                  <input type="hidden" name="planId" value={plan.id} />
                  <button type="submit" className="boton boton-secundario" disabled={pendiente}>
                    Cambiar a {plan.nombre}
                  </button>
                </form>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
