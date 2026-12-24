import "server-only";
import { headers } from "next/headers";

// Configuración leída de variables de entorno (ver .env.example).
// Se lee en tiempo de petición, nunca en el build, para no "hornear" valores.

export function proveedorConfigurado(): "simulado" | "stripe" {
  return process.env.PAGOS_PROVEEDOR === "stripe" ? "stripe" : "simulado";
}

export function secretoWebhookSimulado() {
  return process.env.SIMULADO_WEBHOOK_SECRET ?? "whsec_simulado_solo_para_desarrollo";
}

// URL pública de la app, para armar enlaces absolutos (los que el proveedor
// usa para volver a la app o para mandar webhooks). Si no hay APP_URL,
// se deduce de la petición actual.
export async function urlDeLaApp() {
  if (process.env.APP_URL) return process.env.APP_URL.replace(/\/$/, "");
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const protocolo = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  return `${protocolo}://${host}`;
}
