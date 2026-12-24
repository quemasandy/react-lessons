import type { EventoDePago } from "./eventos";
import type { Suscripcion } from "../db";

type Datos = { suscripciones: Suscripcion[]; eventosProcesados: string[] };

export type ResultadoEvento = "aplicado" | "duplicado" | "desordenado" | "ignorado";

// Suma un mes de calendario. setMonth(+1) sobre el 31 de enero daría el 3 de
// marzo; aquí el día se limita al último del mes siguiente (28 o 29 de febrero).
export function sumarUnMes(desde: Date) {
  const anio = desde.getUTCFullYear();
  const mes = desde.getUTCMonth() + 1;
  const ultimoDia = new Date(Date.UTC(anio, mes + 1, 0)).getUTCDate();
  const fin = new Date(desde);
  fin.setUTCFullYear(anio, mes, Math.min(desde.getUTCDate(), ultimoDia));
  return fin.toISOString();
}

function grupoDe(evento: EventoDePago) {
  if (evento.tipo === "pago.completado" || evento.tipo === "pago.fallido") return "pago";
  if (evento.tipo === "suscripcion.actualizada") return "actualizacion";
  return null;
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

  // Un evento más viejo que el último aplicado DE SU MISMO GRUPO llegó tarde:
  // si lo aplicáramos, un "pago fallido" antiguo podría pisar un pago aprobado
  // después. El orden se compara por grupo porque los eventos de pago y los de
  // actualización cambian datos distintos: una actualización más nueva no debe
  // tapar la confirmación del primer pago (Stripe puede mandarlas en otro orden).
  // La cancelación no necesita orden: es definitiva.
  const grupo = grupoDe(evento);
  // Datos guardados por una versión anterior, con una sola fecha para todo.
  if (typeof s.ultimoEventoEn === "string") {
    s.ultimoEventoEn = { pago: s.ultimoEventoEn, actualizacion: s.ultimoEventoEn };
  }
  if (grupo && evento.creadoEn) {
    const ultimo = s.ultimoEventoEn?.[grupo];
    if (ultimo && evento.creadoEn < ultimo) {
      datos.eventosProcesados.push(evento.id);
      return "desordenado";
    }
    s.ultimoEventoEn = { ...s.ultimoEventoEn, [grupo]: evento.creadoEn };
  }

  switch (evento.tipo) {
    case "pago.completado":
      s.estado = "activa";
      s.idEnProveedor = evento.idEnProveedor ?? s.idEnProveedor;
      // Si una actualización ya trajo el periodo real del proveedor, se conserva;
      // el mes calculado aquí es solo para cuando nadie informó uno.
      s.periodoTerminaEn = evento.periodoTerminaEn ?? s.periodoTerminaEn ?? sumarUnMes(ahora);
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
