import assert from "node:assert/strict";
import { test } from "node:test";
import { ErrorDeFirma, firmar, verificarFirma } from "../src/lib/pagos/firma.ts";

const secreto = "secreto-de-prueba";
const cuerpo = JSON.stringify({ id: "evt_1", tipo: "pago.completado" });
const t = 1_700_000_000;

test("acepta una firma válida", () => {
  assert.doesNotThrow(() => verificarFirma(cuerpo, firmar(cuerpo, secreto, t), secreto, { ahora: t + 10 }));
});

test("rechaza un cuerpo alterado", () => {
  const firma = firmar(cuerpo, secreto, t);
  assert.throws(() => verificarFirma(cuerpo.replace("evt_1", "evt_2"), firma, secreto, { ahora: t }), ErrorDeFirma);
});

test("rechaza otro secreto", () => {
  assert.throws(() => verificarFirma(cuerpo, firmar(cuerpo, "otro", t), secreto, { ahora: t }), ErrorDeFirma);
});

test("rechaza una firma vieja (reenvío)", () => {
  assert.throws(
    () => verificarFirma(cuerpo, firmar(cuerpo, secreto, t), secreto, { ahora: t + 301 }),
    /demasiado antigua/,
  );
});

test("rechaza una cabecera ausente o mal formada", () => {
  assert.throws(() => verificarFirma(cuerpo, null, secreto), ErrorDeFirma);
  assert.throws(() => verificarFirma(cuerpo, "basura", secreto), ErrorDeFirma);
});
