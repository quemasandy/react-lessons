import assert from "node:assert/strict";
import { test } from "node:test";
import { esquemaCheckout, esquemaTarjeta, pasaLuhn, vencimientoEsFuturo } from "../src/lib/validaciones.ts";

test("Luhn: tarjetas de prueba válidas e inválidas", () => {
  assert.ok(pasaLuhn("4242424242424242"));
  assert.ok(pasaLuhn("4000000000000002"));
  assert.ok(!pasaLuhn("4242424242424241"));
});

test("vencimiento: el mes en curso todavía vale", () => {
  const hoy = new Date(2026, 11, 24);
  assert.ok(vencimientoEsFuturo("12/26", hoy));
  assert.ok(!vencimientoEsFuturo("11/26", hoy));
});

test("checkout: normaliza el correo y rechaza planes inventados", () => {
  const ok = esquemaCheckout.parse({ planId: "pro", nombre: " Ana ", correo: " ANA@Ejemplo.com " });
  assert.equal(ok.correo, "ana@ejemplo.com");
  assert.equal(ok.nombre, "Ana");
  assert.ok(!esquemaCheckout.safeParse({ planId: "gratis", nombre: "Ana", correo: "a@b.co" }).success);
});

test("tarjeta: acepta espacios en el número", () => {
  const r = esquemaTarjeta.safeParse({ titular: "Ana", numero: "4242 4242 4242 4242", vencimiento: "12/39", cvc: "123" });
  assert.ok(r.success);
  assert.equal(r.data?.numero, "4242424242424242");
});
