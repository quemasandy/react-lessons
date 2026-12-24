// Envía un webhook firmado al endpoint simulado, como lo haría un proveedor.
// Uso: npm run webhook -- <suscripcionId> [tipo] [--firma-mala]
//   tipo: pago.completado | pago.fallido | suscripcion.cancelada
import { firmar } from "../src/lib/pagos/firma.ts";

const [suscripcionId, tipo = "pago.completado", bandera] = process.argv.slice(2);
if (!suscripcionId) {
  console.error("Uso: npm run webhook -- <suscripcionId> [tipo] [--firma-mala]");
  process.exit(1);
}
const url = `${process.env.APP_URL ?? "http://localhost:3000"}/api/webhooks/simulado`;
const secreto = process.env.SIMULADO_WEBHOOK_SECRET ?? "whsec_simulado_solo_para_desarrollo";
const cuerpo = JSON.stringify({ id: `evt_cli_${Date.now()}`, tipo, suscripcionId });
const firma = firmar(cuerpo, bandera === "--firma-mala" ? "secreto-equivocado" : secreto);

const respuesta = await fetch(url, {
  method: "POST",
  headers: { "Content-Type": "application/json", "x-simulado-firma": firma },
  body: cuerpo,
});
console.log(respuesta.status, await respuesta.text());
