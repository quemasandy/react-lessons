import "server-only";
import { buscarPlan } from "@/data/planes";
import { ahora, consultar, nuevoId, transaccion, type SesionSimulada } from "../db";
import type { ProveedorDePagos } from "./proveedor";

// Proveedor simulado: imita a una pasarela con página de pago alojada
// (como Stripe Checkout) pero todo vive en esta app y nada se cobra.
export const proveedorSimulado: ProveedorDePagos = {
  nombre: "simulado",
  async crearSesionDePago({ suscripcion, plan }) {
    const id = nuevoId("ses_sim");
    await transaccion((datos) => {
      datos.sesionesSimuladas.push({
        id,
        suscripcionId: suscripcion.id,
        montoCentavos: plan.precioMensualCentavos,
        estado: "abierta",
        creadaEn: ahora(),
      });
    });
    return { id, url: `/pago-simulado/${id}` };
  },
};

export async function obtenerSesionSimulada(id: string) {
  return consultar((datos) => {
    const sesion = datos.sesionesSimuladas.find((s) => s.id === id);
    if (!sesion) return null;
    const suscripcion = datos.suscripciones.find((s) => s.id === sesion.suscripcionId)!;
    return { sesion, suscripcion, plan: buscarPlan(suscripcion.planId)! };
  });
}

export async function cerrarSesionSimulada(id: string, estado: SesionSimulada["estado"]) {
  await transaccion((datos) => {
    const sesion = datos.sesionesSimuladas.find((s) => s.id === id);
    if (sesion) sesion.estado = estado;
  });
}

// Tarjetas de prueba, al estilo de las pasarelas reales.
export const TARJETA_APROBADA = "4242424242424242";
export const TARJETA_RECHAZADA = "4000000000000002";
