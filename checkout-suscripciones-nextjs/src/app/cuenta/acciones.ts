"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { buscarPlan } from "@/data/planes";
import { urlDeLaApp } from "@/lib/config";
import { obtenerProveedor } from "@/lib/pagos/proveedor";
import { cerrarSesion, clienteActual, iniciarSesion } from "@/lib/sesion";
import { clientePorCorreo, suscripcionVigenteDe } from "@/lib/suscripciones";
import { esquemaCheckout } from "@/lib/validaciones";

export type EstadoAccion = { error?: string; exito?: string };

// Demostración: "entrar" solo con el correo. NO lo hagas así en producción;
// ahí harías falta una contraseña, un enlace mágico o un proveedor de identidad.
export async function ingresar(_anterior: EstadoAccion, formData: FormData): Promise<EstadoAccion> {
  const correo = esquemaCheckout.shape.correo.safeParse(formData.get("correo"));
  if (!correo.success) return { error: correo.error.issues[0].message };
  const cliente = await clientePorCorreo(correo.data);
  if (!cliente) return { error: "No hay ninguna cuenta con ese correo. Elige un plan para crearla." };
  await iniciarSesion(cliente.id);
  redirect("/cuenta");
}

export async function salir() {
  await cerrarSesion();
  redirect("/");
}

// Nunca confiamos en un id de suscripción que venga del navegador: la
// buscamos a partir del cliente de la cookie. Así nadie puede tocar la
// suscripción de otra persona cambiando un campo oculto.
async function suscripcionDelClienteActual() {
  const cliente = await clienteActual();
  if (!cliente) redirect("/cuenta/ingresar");
  const suscripcion = await suscripcionVigenteDe(cliente.id);
  if (!suscripcion || suscripcion.estado !== "activa") return null;
  return suscripcion;
}

const esquemaCambio = z.object({ planId: esquemaCheckout.shape.planId });

export async function cambiarPlan(_anterior: EstadoAccion, formData: FormData): Promise<EstadoAccion> {
  const datos = esquemaCambio.safeParse({ planId: formData.get("planId") });
  if (!datos.success) return { error: "Elige un plan válido." };
  const suscripcion = await suscripcionDelClienteActual();
  if (!suscripcion) return { error: "No tienes un plan activo para cambiar." };
  if (suscripcion.planId === datos.data.planId) return { error: "Ya estás en ese plan." };

  const planNuevo = buscarPlan(datos.data.planId)!;
  try {
    await obtenerProveedor().cambiarPlan({ suscripcion, planNuevo, urlApp: await urlDeLaApp() });
  } catch (error) {
    console.error("No se pudo cambiar el plan", error);
    return { error: "No pudimos cambiar el plan. Intenta de nuevo." };
  }
  // refresh() vuelve a renderizar la página actual con los datos nuevos.
  refresh();
  return { exito: `Listo, ahora estás en el plan ${planNuevo.nombre}.` };
}

// useActionState le pasa (estadoAnterior, formData), pero esta acción no los
// necesita: con .bind recibe solo si se cancela al final del periodo o se reanuda.
export async function programarCancelacion(alFinalDelPeriodo: boolean): Promise<EstadoAccion> {
  const suscripcion = await suscripcionDelClienteActual();
  if (!suscripcion) return { error: "No tienes un plan activo." };
  try {
    await obtenerProveedor().programarCancelacion({ suscripcion, alFinalDelPeriodo, urlApp: await urlDeLaApp() });
  } catch (error) {
    console.error("No se pudo programar la cancelación", error);
    return { error: "No pudimos guardar el cambio. Intenta de nuevo." };
  }
  refresh();
  return {
    exito: alFinalDelPeriodo
      ? "Tu plan se cancelará al final del periodo. Puedes reanudarlo antes de esa fecha."
      : "Listo, tu plan seguirá renovándose.",
  };
}

export async function cancelarAhora(): Promise<EstadoAccion> {
  const suscripcion = await suscripcionDelClienteActual();
  if (!suscripcion) return { error: "No tienes un plan activo." };
  try {
    await obtenerProveedor().cancelarAhora({ suscripcion, urlApp: await urlDeLaApp() });
  } catch (error) {
    console.error("No se pudo cancelar", error);
    return { error: "No pudimos cancelar el plan. Intenta de nuevo." };
  }
  refresh();
  return { exito: "Tu plan quedó cancelado." };
}
