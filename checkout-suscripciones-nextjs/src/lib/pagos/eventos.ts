import type { PlanId } from "@/data/planes";

// Evento normalizado: cada proveedor traduce sus webhooks a esta forma, así
// el resto de la app no depende de los nombres ni del formato de un proveedor.
export type EventoDePago =
  | { id: string; tipo: "pago.completado"; suscripcionId: string; idEnProveedor?: string; periodoTerminaEn?: string }
  | { id: string; tipo: "pago.fallido"; suscripcionId: string }
  | {
      id: string;
      tipo: "suscripcion.actualizada";
      suscripcionId: string;
      planId?: PlanId;
      cancelarAlFinalDelPeriodo?: boolean;
      periodoTerminaEn?: string;
    }
  | { id: string; tipo: "suscripcion.cancelada"; suscripcionId: string };
