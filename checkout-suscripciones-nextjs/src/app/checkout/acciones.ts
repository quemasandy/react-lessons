"use server";

import { redirect } from "next/navigation";
import { buscarPlan } from "@/data/planes";
import { urlDeLaApp } from "@/lib/config";
import { obtenerProveedor } from "@/lib/pagos/proveedor";
import { iniciarSesion } from "@/lib/sesion";
import {
  clientePorCorreo,
  crearSuscripcionPendiente,
  guardarSesionDePago,
  suscripcionVigenteDe,
} from "@/lib/suscripciones";
import { erroresPorCampo, esquemaCheckout } from "@/lib/validaciones";

export type EstadoCheckout = {
  errores?: Record<string, string>;
  mensaje?: string;
  valores?: { nombre: string; correo: string };
};

// Server Action: una función que corre en el servidor y que el formulario
// llama directamente. Next.js crea el endpoint HTTP por nosotros.
// Con useActionState recibe el estado anterior como primer argumento.
export async function iniciarCheckout(
  _anterior: EstadoCheckout,
  formData: FormData,
): Promise<EstadoCheckout> {
  const valores = {
    nombre: String(formData.get("nombre") ?? ""),
    correo: String(formData.get("correo") ?? ""),
  };
  const resultado = esquemaCheckout.safeParse({ ...valores, planId: formData.get("planId") });
  if (!resultado.success) {
    // Devolvemos los valores para que el formulario no se vacíe.
    return { errores: erroresPorCampo(resultado.error), valores };
  }

  // Regla de negocio: un cliente tiene un solo plan activo a la vez.
  const existente = await clientePorCorreo(resultado.data.correo);
  const vigente = existente ? await suscripcionVigenteDe(existente.id) : null;
  if (vigente?.estado === "activa") {
    return {
      mensaje: "Ese correo ya tiene un plan activo. Entra a tu cuenta para cambiarlo.",
      valores,
    };
  }

  const proveedor = obtenerProveedor();
  const plan = buscarPlan(resultado.data.planId)!;
  let urlDePago: string;
  try {
    const { cliente, suscripcion } = await crearSuscripcionPendiente({
      ...resultado.data,
      proveedor: proveedor.nombre,
    });
    const sesion = await proveedor.crearSesionDePago({
      suscripcion,
      cliente,
      plan,
      urlApp: await urlDeLaApp(),
    });
    await guardarSesionDePago(suscripcion.id, sesion.id);
    // Las cookies solo se pueden escribir en Server Actions o Route Handlers,
    // no mientras se renderiza una página.
    await iniciarSesion(cliente.id);
    urlDePago = sesion.url;
  } catch (error) {
    console.error("No se pudo crear la sesión de pago", error);
    return { mensaje: "No pudimos iniciar el pago. Intenta de nuevo en un momento.", valores };
  }

  // redirect() lanza una excepción especial, por eso va fuera del try/catch.
  redirect(urlDePago);
}
