import "server-only";
import type { PlanId } from "@/data/planes";
import type { Suscripcion } from "../db";
import type { EventoDePago } from "./eventos";
import { verificarFirma } from "./firma";
import type { ProveedorDePagos } from "./proveedor";

// Adaptador para Stripe en MODO DE PRUEBA, con fetch a su API REST (sin SDK),
// para ver qué pasa por debajo. Solo se usa si PAGOS_PROVEEDOR=stripe.
// Necesita una cuenta de Stripe en modo de prueba (ver .env.example).

function claveDePrueba() {
  const clave = process.env.STRIPE_SECRET_KEY ?? "";
  // Candado: esta app de aprendizaje se niega a usar claves de producción.
  if (!/^(sk|rk)_test_/.test(clave)) {
    throw new Error("STRIPE_SECRET_KEY debe ser una clave de prueba (sk_test_...).");
  }
  return clave;
}

const precios = (): Record<PlanId, string | undefined> => ({
  basico: process.env.STRIPE_PRECIO_BASICO,
  pro: process.env.STRIPE_PRECIO_PRO,
  equipo: process.env.STRIPE_PRECIO_EQUIPO,
});

export function precioDePlan(planId: PlanId) {
  const precio = precios()[planId];
  if (!precio) throw new Error(`Falta STRIPE_PRECIO_${planId.toUpperCase()} en el entorno.`);
  return precio;
}

function planDePrecio(precioId: string | undefined): PlanId | undefined {
  return (Object.entries(precios()) as [PlanId, string | undefined][]).find(([, p]) => p === precioId)?.[0];
}

// Stripe recibe formularios (x-www-form-urlencoded) y responde JSON.
export async function llamarStripe<T = Record<string, unknown>>(
  ruta: string,
  { metodo = "POST", parametros }: { metodo?: "GET" | "POST" | "DELETE"; parametros?: Record<string, string> } = {},
): Promise<T> {
  const respuesta = await fetch(`https://api.stripe.com/v1/${ruta}`, {
    method: metodo,
    headers: {
      Authorization: `Bearer ${claveDePrueba()}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: parametros ? new URLSearchParams(parametros) : undefined,
  });
  const json = await respuesta.json();
  if (!respuesta.ok) throw new Error(`Stripe ${respuesta.status}: ${json?.error?.message ?? "error"}`);
  return json as T;
}

function idEnStripe(suscripcion: Suscripcion) {
  if (!suscripcion.idEnProveedor) throw new Error("La suscripción aún no tiene id en Stripe.");
  return suscripcion.idEnProveedor;
}

const aIso = (segundos?: number) => (segundos ? new Date(segundos * 1000).toISOString() : undefined);

type ObjetoStripe = {
  metadata?: Record<string, string>;
  subscription?: string;
  payment_status?: string;
  cancel_at_period_end?: boolean;
  current_period_end?: number;
  items?: { data: { price: { id: string }; current_period_end?: number }[] };
  subscription_details?: { metadata?: Record<string, string> };
  parent?: { subscription_details?: { metadata?: Record<string, string> } };
};

export const proveedorStripe: ProveedorDePagos = {
  nombre: "stripe",

  async crearSesionDePago({ suscripcion, cliente, plan, urlApp }) {
    const sesion = await llamarStripe<{ id: string; url: string }>("checkout/sessions", {
      parametros: {
        mode: "subscription",
        "line_items[0][price]": precioDePlan(plan.id),
        "line_items[0][quantity]": "1",
        customer_email: cliente.correo,
        client_reference_id: suscripcion.id,
        "metadata[suscripcionId]": suscripcion.id,
        // Para que los eventos de la suscripción también traigan nuestro id.
        "subscription_data[metadata][suscripcionId]": suscripcion.id,
        // Stripe reemplaza {CHECKOUT_SESSION_ID} por el id real.
        success_url: `${urlApp}/checkout/exito?sesion={CHECKOUT_SESSION_ID}`,
        cancel_url: `${urlApp}/checkout/${plan.id}`,
      },
    });
    return { id: sesion.id, url: sesion.url };
  },

  async cambiarPlan({ suscripcion, planNuevo }) {
    const id = idEnStripe(suscripcion);
    // Para cambiar el precio hay que decir qué ítem de la suscripción se reemplaza.
    const actual = await llamarStripe<{ items: { data: { id: string }[] } }>(`subscriptions/${id}`, { metodo: "GET" });
    await llamarStripe(`subscriptions/${id}`, {
      parametros: {
        "items[0][id]": actual.items.data[0].id,
        "items[0][price]": precioDePlan(planNuevo.id),
        // Cobra o abona la diferencia proporcional en la próxima factura.
        proration_behavior: "create_prorations",
      },
    });
  },

  async programarCancelacion({ suscripcion, alFinalDelPeriodo }) {
    await llamarStripe(`subscriptions/${idEnStripe(suscripcion)}`, {
      parametros: { cancel_at_period_end: String(alFinalDelPeriodo) },
    });
  },

  async cancelarAhora({ suscripcion }) {
    await llamarStripe(`subscriptions/${idEnStripe(suscripcion)}`, { metodo: "DELETE" });
  },

  interpretarWebhook(cuerpo, cabeceras) {
    const secreto = process.env.STRIPE_WEBHOOK_SECRET;
    if (!secreto) throw new Error("Falta STRIPE_WEBHOOK_SECRET en el entorno.");
    verificarFirma(cuerpo, cabeceras.get("stripe-signature"), secreto);

    const evento = JSON.parse(cuerpo) as {
      id: string;
      type: string;
      created: number;
      data: { object: ObjetoStripe };
    };
    const o = evento.data.object;
    const base = { id: evento.id, creadoEn: aIso(evento.created) };

    // Traducción de los tipos de Stripe a los eventos de la app.
    switch (evento.type) {
      case "checkout.session.completed": {
        const suscripcionId = o.metadata?.suscripcionId;
        if (!suscripcionId || (o.payment_status !== "paid" && o.payment_status !== "no_payment_required")) return null;
        return { ...base, tipo: "pago.completado", suscripcionId, idEnProveedor: o.subscription };
      }
      case "invoice.payment_failed": {
        const suscripcionId =
          o.parent?.subscription_details?.metadata?.suscripcionId ?? o.subscription_details?.metadata?.suscripcionId;
        return suscripcionId ? { ...base, tipo: "pago.fallido", suscripcionId } : null;
      }
      case "customer.subscription.updated": {
        const suscripcionId = o.metadata?.suscripcionId;
        if (!suscripcionId) return null;
        const item = o.items?.data[0];
        return {
          ...base,
          tipo: "suscripcion.actualizada",
          suscripcionId,
          planId: planDePrecio(item?.price.id),
          cancelarAlFinalDelPeriodo: o.cancel_at_period_end,
          periodoTerminaEn: aIso(item?.current_period_end ?? o.current_period_end),
        } satisfies EventoDePago;
      }
      case "customer.subscription.deleted": {
        const suscripcionId = o.metadata?.suscripcionId;
        return suscripcionId ? { ...base, tipo: "suscripcion.cancelada", suscripcionId } : null;
      }
      default:
        return null;
    }
  },
};
