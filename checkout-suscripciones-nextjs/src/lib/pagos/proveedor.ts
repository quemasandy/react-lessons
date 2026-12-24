import "server-only";
import type { Cliente, Suscripcion } from "../db";
import type { Plan } from "@/data/planes";
import { proveedorConfigurado } from "../config";
import type { EventoDePago } from "./eventos";
import { proveedorSimulado } from "./simulado";
import { proveedorStripe } from "./stripe";

// Un "puerto" (interfaz) para el proveedor de pagos. La app solo conoce esta
// interfaz, así se puede cambiar el proveedor sin tocar las páginas.
export interface ProveedorDePagos {
  nombre: Suscripcion["proveedor"];
  // Crea una sesión de pago y devuelve la URL a la que mandar al cliente.
  crearSesionDePago(entrada: {
    suscripcion: Suscripcion;
    cliente: Cliente;
    plan: Plan;
    urlApp: string;
  }): Promise<{ id: string; url: string }>;
  // Verifica la firma de un webhook y lo traduce a un evento de la app.
  // Devuelve null si es un tipo de evento que no nos interesa.
  // Lanza ErrorDeFirma si la firma no es válida.
  interpretarWebhook(cuerpo: string, cabeceras: Headers): EventoDePago | null;
  // Cambios sobre una suscripción ya pagada. El resultado llega por webhook,
  // así que estos métodos solo piden el cambio al proveedor.
  cambiarPlan(entrada: { suscripcion: Suscripcion; planNuevo: Plan; urlApp: string }): Promise<void>;
  programarCancelacion(entrada: {
    suscripcion: Suscripcion;
    alFinalDelPeriodo: boolean;
    urlApp: string;
  }): Promise<void>;
  cancelarAhora(entrada: { suscripcion: Suscripcion; urlApp: string }): Promise<void>;
}

const proveedores = { simulado: proveedorSimulado, stripe: proveedorStripe };

export function obtenerProveedor(): ProveedorDePagos {
  return proveedores[proveedorConfigurado()];
}

// Para el endpoint de webhooks: solo acepta el proveedor que está configurado.
export function proveedorPorNombre(nombre: string): ProveedorDePagos | null {
  return nombre === proveedorConfigurado() ? proveedores[nombre] : null;
}
