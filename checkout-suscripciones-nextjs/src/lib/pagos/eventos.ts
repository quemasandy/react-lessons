import type { PlanId } from "@/data/planes";

// Evento normalizado: cada proveedor traduce sus webhooks a esta forma, así
// el resto de la app no depende de los nombres ni del formato de un proveedor.
type Comun = {
  id: string;
  suscripcionId: string;
  // Cuándo ocurrió el evento en el proveedor (ISO). Los webhooks pueden llegar
  // desordenados: con esta fecha se descarta uno más viejo que el último aplicado.
  creadoEn?: string;
};

export type EventoDePago = Comun &
  (
    | { tipo: "pago.completado"; idEnProveedor?: string; periodoTerminaEn?: string }
    | { tipo: "pago.fallido" }
    | {
        tipo: "suscripcion.actualizada";
        planId?: PlanId;
        cancelarAlFinalDelPeriodo?: boolean;
        periodoTerminaEn?: string;
      }
    | { tipo: "suscripcion.cancelada" }
  );
