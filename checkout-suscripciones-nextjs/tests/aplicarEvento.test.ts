import assert from "node:assert/strict";
import { test } from "node:test";
import { aplicarEvento } from "../src/lib/pagos/aplicarEvento.ts";
import type { Suscripcion } from "../src/lib/db.ts";

function datosCon(estado: Suscripcion["estado"]): { eventosProcesados: string[]; suscripciones: Suscripcion[] } {
  return {
    eventosProcesados: [],
    suscripciones: [
      {
        id: "sus_1",
        clienteId: "cli_1",
        planId: "basico",
        estado,
        proveedor: "simulado",
        cancelarAlFinalDelPeriodo: false,
        creadaEn: "",
        actualizadaEn: "",
      },
    ],
  };
}

test("un pago completado activa la suscripción", () => {
  const datos = datosCon("pendiente");
  const r = aplicarEvento(datos, { id: "evt_1", tipo: "pago.completado", suscripcionId: "sus_1" });
  assert.equal(r, "aplicado");
  assert.equal(datos.suscripciones[0].estado, "activa");
  assert.ok(datos.suscripciones[0].periodoTerminaEn);
});

test("el mismo evento dos veces se aplica una sola vez (idempotencia)", () => {
  const datos = datosCon("pendiente");
  const evento = { id: "evt_1", tipo: "pago.completado", suscripcionId: "sus_1" } as const;
  aplicarEvento(datos, evento);
  datos.suscripciones[0].estado = "pago_fallido";
  assert.equal(aplicarEvento(datos, evento), "duplicado");
  assert.equal(datos.suscripciones[0].estado, "pago_fallido");
});

test("un evento atrasado no revive una suscripción cancelada", () => {
  const datos = datosCon("cancelada");
  aplicarEvento(datos, { id: "evt_2", tipo: "pago.completado", suscripcionId: "sus_1" });
  assert.equal(datos.suscripciones[0].estado, "cancelada");
});

test("un cambio de plan actualiza el plan", () => {
  const datos = datosCon("activa");
  aplicarEvento(datos, { id: "evt_3", tipo: "suscripcion.actualizada", suscripcionId: "sus_1", planId: "pro" });
  assert.equal(datos.suscripciones[0].planId, "pro");
});

test("ignora eventos de suscripciones desconocidas", () => {
  const datos = datosCon("activa");
  assert.equal(aplicarEvento(datos, { id: "evt_4", tipo: "pago.fallido", suscripcionId: "sus_x" }), "ignorado");
});
