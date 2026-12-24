import "server-only";
import { buscarPlan } from "@/data/planes";
import { secretoWebhookSimulado } from "../config";
import { ahora, consultar, nuevoId, transaccion } from "../db";
import type { EventoDePago } from "./eventos";
import { firmar, verificarFirma } from "./firma";
import type { ProveedorDePagos } from "./proveedor";

const CABECERA_FIRMA = "x-simulado-firma";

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

  interpretarWebhook(cuerpo, cabeceras) {
    verificarFirma(cuerpo, cabeceras.get(CABECERA_FIRMA), secretoWebhookSimulado());
    // El simulador ya manda los eventos en la forma de la app.
    return JSON.parse(cuerpo) as EventoDePago;
  },

  // El simulador aplica los cambios al instante y avisa por webhook sin demora.
  async cambiarPlan({ suscripcion, planNuevo, urlApp }) {
    await emitirWebhookSimulado(
      urlApp,
      { tipo: "suscripcion.actualizada", suscripcionId: suscripcion.id, planId: planNuevo.id },
      0,
    );
  },

  async programarCancelacion({ suscripcion, alFinalDelPeriodo, urlApp }) {
    await emitirWebhookSimulado(
      urlApp,
      {
        tipo: "suscripcion.actualizada",
        suscripcionId: suscripcion.id,
        cancelarAlFinalDelPeriodo: alFinalDelPeriodo,
      },
      0,
    );
  },

  async cancelarAhora({ suscripcion, urlApp }) {
    await emitirWebhookSimulado(urlApp, { tipo: "suscripcion.cancelada", suscripcionId: suscripcion.id }, 0);
  },
};

type EventoSinId = EventoDePago extends infer E ? (E extends EventoDePago ? Omit<E, "id" | "creadoEn"> : never) : never;

// Hace lo que hace una pasarela real: avisa a la app por HTTP, con el cuerpo
// firmado, un momento después del pago. Así se prueba el mismo endpoint
// /api/webhooks/simulado que usaría un proveedor de verdad.
export async function emitirWebhookSimulado(
  urlApp: string,
  evento: EventoSinId,
  demoraMs = 1500,
  // La fecha es la del hecho, no la de la entrega, que llega después.
  creadoEn = ahora(),
) {
  await new Promise((r) => setTimeout(r, demoraMs));
  const cuerpo = JSON.stringify({ id: nuevoId("evt_sim"), creadoEn, ...evento });
  const respuesta = await fetch(`${urlApp}/api/webhooks/simulado`, {
    method: "POST",
    headers: { "Content-Type": "application/json", [CABECERA_FIRMA]: firmar(cuerpo, secretoWebhookSimulado()) },
    body: cuerpo,
  });
  if (!respuesta.ok) {
    throw new Error(`El webhook simulado falló: ${respuesta.status} ${await respuesta.text()}`);
  }
}

export async function obtenerSesionSimulada(id: string) {
  return consultar((datos) => {
    const sesion = datos.sesionesSimuladas.find((s) => s.id === id);
    if (!sesion) return null;
    const suscripcion = datos.suscripciones.find((s) => s.id === sesion.suscripcionId)!;
    return { sesion, suscripcion, plan: buscarPlan(suscripcion.planId)! };
  });
}

// Revisa y cierra la sesión en UNA transacción. Si se revisara primero y se
// actualizara después, dos envíos a la vez (dos pestañas) podrían pasar la
// revisión y el segundo pisaría al primero.
export async function cobrarSesionSimulada(id: string, aprobado: boolean) {
  return transaccion((datos) => {
    const sesion = datos.sesionesSimuladas.find((s) => s.id === id);
    if (!sesion || sesion.estado === "pagada") return null;
    sesion.estado = aprobado ? "pagada" : "rechazada";
    // Se toma dentro de la transacción: así la fecha respeta el orden real de los cobros.
    const ocurridoEn = ahora();
    const suscripcion = datos.suscripciones.find((s) => s.id === sesion.suscripcionId)!;
    // Reintento tras un rechazo: vuelve a "pendiente" para que la página de
    // estado espere el webhook en vez de mostrar el fallo anterior.
    if (aprobado && suscripcion.estado === "pago_fallido") {
      suscripcion.estado = "pendiente";
      suscripcion.actualizadaEn = ahora();
    }
    return { suscripcionId: suscripcion.id, ocurridoEn };
  });
}

// Tarjetas de prueba, al estilo de las pasarelas reales.
export const TARJETA_APROBADA = "4242424242424242";
export const TARJETA_RECHAZADA = "4000000000000002";
