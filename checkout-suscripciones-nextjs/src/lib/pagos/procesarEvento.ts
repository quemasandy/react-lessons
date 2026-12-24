import "server-only";
import { transaccion } from "../db";
import { aplicarEvento } from "./aplicarEvento";
import type { EventoDePago } from "./eventos";

// Revisar el id y aplicar el cambio ocurren en la misma transacción, para que
// dos entregas simultáneas del mismo evento no lo apliquen dos veces.
export function procesarEvento(evento: EventoDePago) {
  return transaccion((datos) => aplicarEvento(datos, evento));
}
