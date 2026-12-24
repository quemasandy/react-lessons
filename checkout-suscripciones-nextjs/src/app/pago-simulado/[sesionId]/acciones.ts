"use server";

import { redirect } from "next/navigation";
import { after } from "next/server";
import { urlDeLaApp } from "@/lib/config";
import { TARJETA_RECHAZADA, cobrarSesionSimulada, emitirWebhookSimulado } from "@/lib/pagos/simulado";
import { erroresPorCampo, esquemaTarjeta } from "@/lib/validaciones";

export type EstadoPago = { errores?: Record<string, string>; mensaje?: string };

// Esta acción hace de "pasarela". En una app real NUNCA recibirías el número
// de tarjeta en tu servidor: lo captura la página o el formulario del
// proveedor (así evitas el alcance de PCI DSS). Aquí no se guarda ni se registra.
export async function pagarSesionSimulada(
  sesionId: string,
  _anterior: EstadoPago,
  formData: FormData,
): Promise<EstadoPago> {
  const resultado = esquemaTarjeta.safeParse({
    titular: formData.get("titular"),
    numero: formData.get("numero"),
    vencimiento: formData.get("vencimiento"),
    cvc: formData.get("cvc"),
  });
  if (!resultado.success) return { errores: erroresPorCampo(resultado.error) };

  const aprobado = resultado.data.numero !== TARJETA_RECHAZADA;
  const cobro = await cobrarSesionSimulada(sesionId, aprobado);
  if (!cobro) {
    return { mensaje: "Esta sesión de pago ya no está disponible." };
  }
  const urlApp = await urlDeLaApp();
  const { suscripcionId, ocurridoEn } = cobro;

  if (!aprobado) {
    after(() => emitirWebhookSimulado(urlApp, { tipo: "pago.fallido", suscripcionId }, 1500, ocurridoEn));
    return { mensaje: "El banco rechazó el pago. Prueba con otra tarjeta." };
  }

  // after() corre DESPUÉS de enviar la respuesta: el cliente ya ve la página
  // de "confirmando…" y el aviso llega por webhook, como con una pasarela real.
  after(() =>
    emitirWebhookSimulado(
      urlApp,
      { tipo: "pago.completado", suscripcionId, idEnProveedor: `sub_sim_${suscripcionId}` },
      1500,
      ocurridoEn,
    ),
  );

  redirect(`/checkout/exito?sesion=${sesionId}`);
}
