import assert from "node:assert/strict";
import { test } from "node:test";
import { aplicarEvento, sumarUnMes } from "../src/lib/pagos/aplicarEvento.ts";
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

test("sumar un mes no se pasa al mes siguiente (31 de enero → 28 de febrero)", () => {
  assert.equal(sumarUnMes(new Date("2027-01-31T10:00:00Z")), "2027-02-28T10:00:00.000Z");
  assert.equal(sumarUnMes(new Date("2028-01-31T10:00:00Z")), "2028-02-29T10:00:00.000Z");
  assert.equal(sumarUnMes(new Date("2026-12-24T10:00:00Z")), "2027-01-24T10:00:00.000Z");
});

test("un evento que llega tarde no pisa a uno más nuevo", () => {
  const datos = datosCon("pendiente");
  aplicarEvento(datos, {
    id: "evt_nuevo",
    tipo: "pago.completado",
    suscripcionId: "sus_1",
    creadoEn: "2026-12-24T10:00:05Z",
  });
  const r = aplicarEvento(datos, {
    id: "evt_viejo",
    tipo: "pago.fallido",
    suscripcionId: "sus_1",
    creadoEn: "2026-12-24T10:00:01Z",
  });
  assert.equal(r, "desordenado");
  assert.equal(datos.suscripciones[0].estado, "activa");
});

test("una actualización más nueva no tapa la confirmación del primer pago", () => {
  const datos = datosCon("pendiente");
  aplicarEvento(datos, {
    id: "evt_act",
    tipo: "suscripcion.actualizada",
    suscripcionId: "sus_1",
    cancelarAlFinalDelPeriodo: false,
    creadoEn: "2026-12-24T10:00:05Z",
  });
  const r = aplicarEvento(datos, {
    id: "evt_pago",
    tipo: "pago.completado",
    suscripcionId: "sus_1",
    idEnProveedor: "sub_1",
    creadoEn: "2026-12-24T10:00:01Z",
  });
  assert.equal(r, "aplicado");
  assert.equal(datos.suscripciones[0].estado, "activa");
  assert.equal(datos.suscripciones[0].idEnProveedor, "sub_1");
});

test("un pago que llega después conserva el periodo real que trajo una actualización", () => {
  const datos = datosCon("pendiente");
  aplicarEvento(datos, {
    id: "evt_act",
    tipo: "suscripcion.actualizada",
    suscripcionId: "sus_1",
    periodoTerminaEn: "2027-01-20T00:00:00.000Z",
    creadoEn: "2026-12-24T10:00:05Z",
  });
  aplicarEvento(datos, { id: "evt_pago", tipo: "pago.completado", suscripcionId: "sus_1", creadoEn: "2026-12-24T10:00:01Z" });
  assert.equal(datos.suscripciones[0].periodoTerminaEn, "2027-01-20T00:00:00.000Z");
});

test("acepta la fecha única guardada por la versión anterior", () => {
  const datos = datosCon("activa");
  datos.suscripciones[0].ultimoEventoEn = "2026-12-24T10:00:05Z";
  const r = aplicarEvento(datos, {
    id: "evt_viejo",
    tipo: "pago.fallido",
    suscripcionId: "sus_1",
    creadoEn: "2026-12-24T10:00:01Z",
  });
  assert.equal(r, "desordenado");
  assert.equal(datos.suscripciones[0].estado, "activa");
});
