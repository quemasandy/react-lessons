import "server-only";
import type { Cliente, Suscripcion } from "../db";
import type { Plan } from "@/data/planes";
import { proveedorSimulado } from "./simulado";

// Un "puerto" (interfaz) para el proveedor de pagos. La app solo conoce esta
// interfaz, así se puede cambiar el proveedor sin tocar las páginas.
export interface ProveedorDePagos {
  nombre: Suscripcion["proveedor"];
  // Crea una sesión de pago y devuelve la URL a la que mandar al cliente.
  crearSesionDePago(entrada: {
    suscripcion: Suscripcion;
    cliente: Cliente;
    plan: Plan;
  }): Promise<{ id: string; url: string }>;
}

export function obtenerProveedor(): ProveedorDePagos {
  return proveedorSimulado;
}
