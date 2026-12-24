import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { consultar } from "./db";

// Sesión mínima para aprender: una cookie con el id del cliente y un HMAC que
// impide falsificarla. httpOnly evita que JavaScript del navegador la lea.
// En una app real usarías una librería de autenticación (Auth.js, Clerk,
// iron-session...) e iniciarías sesión con contraseña o enlace mágico.

const COOKIE = "sesion_cliente";
const UN_MES = 60 * 60 * 24 * 30;

function secreto() {
  const valor = process.env.SESSION_SECRET;
  if (!valor && process.env.NODE_ENV === "production") {
    throw new Error("Falta SESSION_SECRET en el entorno.");
  }
  return valor ?? "secreto-de-sesion-solo-para-desarrollo";
}

const firmar = (clienteId: string) => createHmac("sha256", secreto()).update(clienteId).digest("base64url");

export async function iniciarSesion(clienteId: string) {
  (await cookies()).set(COOKIE, `${clienteId}.${firmar(clienteId)}`, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: UN_MES,
  });
}

export async function cerrarSesion() {
  (await cookies()).delete(COOKIE);
}

export async function clienteActual() {
  const valor = (await cookies()).get(COOKIE)?.value;
  if (!valor) return null;
  const [clienteId, firma] = valor.split(".");
  const esperada = Buffer.from(firmar(clienteId));
  const recibida = Buffer.from(firma ?? "");
  if (recibida.length !== esperada.length || !timingSafeEqual(recibida, esperada)) return null;
  return consultar((datos) => datos.clientes.find((c) => c.id === clienteId) ?? null);
}
