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

  // Un evento más viejo que el último aplicado llegó tarde: si lo aplicáramos,
  // un "pago fallido" antiguo podría pisar un pago aprobado después.
  if (evento.creadoEn && s.ultimoEventoEn && evento.creadoEn < s.ultimoEventoEn) {
    datos.eventosProcesados.push(evento.id);
    return "desordenado";
  }
  if (evento.creadoEn) s.ultimoEventoEn = evento.creadoEn;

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
