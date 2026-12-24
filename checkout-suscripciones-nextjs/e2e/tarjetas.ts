import { readFileSync } from "node:fs";
import path from "node:path";

// Las tarjetas de prueba se leen de la pasarela simulada para no repetirlas.
const fuente = readFileSync(path.join(__dirname, "../src/lib/pagos/simulado.ts"), "utf8");

function tarjeta(nombre: string) {
  const numero = fuente.match(new RegExp(`${nombre} = "(\\d+)"`))?.[1];
  if (!numero) throw new Error(`No encontré ${nombre} en simulado.ts`);
  return numero;
}

export const TARJETA_APROBADA = tarjeta("TARJETA_APROBADA");
export const TARJETA_RECHAZADA = tarjeta("TARJETA_RECHAZADA");
