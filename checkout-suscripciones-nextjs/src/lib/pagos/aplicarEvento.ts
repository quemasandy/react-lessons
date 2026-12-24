import type { EventoDePago } from "./eventos";
import type { Suscripcion } from "../db";

type Datos = { suscripciones: Suscripcion[]; eventosProcesados: string[] };

export type ResultadoEvento = "aplicado" | "duplicado" | "ignorado";

function sumarUnMes(desde: Date) {
  const fin = new Date(desde);
  fin.setMonth(fin.getMonth() + 1);
  return fin.toISOString();
}

// Función pura: recibe los datos y un evento, y los modifica. No sabe de HTTP,
// de firmas ni de archivos, así que se prueba fácil (tests/aplicarEvento.test.ts).
//
// Idempotencia: los proveedores reintentan los webhooks y pueden mandar el
// mismo evento dos veces. Guardamos el id y, si ya lo vimos, no hacemos nada.
export function aplicarEvento(datos: Datos, evento: EventoDePago, ahora = new Date()): ResultadoEvento {
  if (datos.eventosProcesados.includes(evento.id)) return "duplicado";

  const s = datos.suscripciones.find((x) => x.id === evento.suscripcionId);
  if (!s) return "ignorado";

  // Una suscripción cancelada no revive con un evento atrasado.
  if (s.estado === "cancelada") {
    datos.eventosProcesados.push(evento.id);
    return "ignorado";
  }

  switch (evento.tipo) {
    case "pago.completado":
      s.estado = "activa";
      s.idEnProveedor = evento.idEnProveedor ?? s.idEnProveedor;
      s.periodoTerminaEn = evento.periodoTerminaEn ?? sumarUnMes(ahora);
      break;
    case "pago.fallido":
      s.estado = "pago_fallido";
      break;
    case "suscripcion.actualizada":
      if (evento.planId) s.planId = evento.planId;
      if (evento.cancelarAlFinalDelPeriodo !== undefined) {
        s.cancelarAlFinalDelPeriodo = evento.cancelarAlFinalDelPeriodo;
      }
      if (evento.periodoTerminaEn) s.periodoTerminaEn = evento.periodoTerminaEn;
      break;
    case "suscripcion.cancelada":
      s.estado = "cancelada";
      s.cancelarAlFinalDelPeriodo = false;
      break;
  }
  s.actualizadaEn = ahora.toISOString();
  datos.eventosProcesados.push(evento.id);
  return "aplicado";
}
