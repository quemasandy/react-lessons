"use server";

import { redirect } from "next/navigation";
import {
  TARJETA_RECHAZADA,
  cerrarSesionSimulada,
  obtenerSesionSimulada,
} from "@/lib/pagos/simulado";
import { activarSuscripcion, marcarPagoFallido } from "@/lib/suscripciones";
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

  const datos = await obtenerSesionSimulada(sesionId);
  if (!datos || datos.sesion.estado === "pagada") {
    return { mensaje: "Esta sesión de pago ya no está disponible." };
  }

  if (resultado.data.numero === TARJETA_RECHAZADA) {
    await cerrarSesionSimulada(sesionId, "rechazada");
    await marcarPagoFallido(datos.suscripcion.id);
    return { mensaje: "El banco rechazó el pago. Prueba con otra tarjeta." };
  }

  await cerrarSesionSimulada(sesionId, "pagada");
  // Por ahora confirmamos el pago aquí mismo. En la etapa 3 lo confirmará un
  // webhook, que es como lo hacen los proveedores reales.
  await activarSuscripcion(datos.suscripcion.id);

  redirect(`/checkout/exito?sesion=${sesionId}`);
}
