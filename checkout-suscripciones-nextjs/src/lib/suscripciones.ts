import "server-only";
import { buscarPlan, type PlanId } from "@/data/planes";
import { ahora, consultar, nuevoId, transaccion, type Suscripcion } from "./db";

// Capa de acceso a datos: las páginas y acciones llaman a estas funciones
// en vez de tocar la "base" directamente.

export async function crearSuscripcionPendiente(entrada: {
  nombre: string;
  correo: string;
  planId: PlanId;
  proveedor: Suscripcion["proveedor"];
}) {
  return transaccion((datos) => {
    let cliente = datos.clientes.find((c) => c.correo === entrada.correo);
    if (!cliente) {
      cliente = {
        id: nuevoId("cli"),
        nombre: entrada.nombre,
        correo: entrada.correo,
        creadoEn: ahora(),
      };
      datos.clientes.push(cliente);
    }
    const suscripcion: Suscripcion = {
      id: nuevoId("sus"),
      clienteId: cliente.id,
      planId: entrada.planId,
      estado: "pendiente",
      proveedor: entrada.proveedor,
      cancelarAlFinalDelPeriodo: false,
      creadaEn: ahora(),
      actualizadaEn: ahora(),
    };
    datos.suscripciones.push(suscripcion);
    return { cliente, suscripcion };
  });
}

export async function guardarSesionDePago(suscripcionId: string, idSesionPago: string) {
  await transaccion((datos) => {
    const s = datos.suscripciones.find((x) => x.id === suscripcionId);
    if (s) {
      s.idSesionPago = idSesionPago;
      s.actualizadaEn = ahora();
    }
  });
}

export async function suscripcionPorSesionDePago(idSesionPago: string) {
  return consultar((datos) => {
    const suscripcion = datos.suscripciones.find((s) => s.idSesionPago === idSesionPago);
    if (!suscripcion) return null;
    const cliente = datos.clientes.find((c) => c.id === suscripcion.clienteId)!;
    return { suscripcion, cliente, plan: buscarPlan(suscripcion.planId)! };
  });
}

export async function clientePorCorreo(correo: string) {
  return consultar((datos) => datos.clientes.find((c) => c.correo === correo) ?? null);
}

// La suscripción que importa para la cuenta: la activa o con pago fallido más
// reciente; si no hay, la última cancelada. Las pendientes (pagos que nunca se
// terminaron) no cuentan.
export async function suscripcionVigenteDe(clienteId: string) {
  return consultar((datos) => {
    const delCliente = datos.suscripciones
      .filter((s) => s.clienteId === clienteId && s.estado !== "pendiente")
      .sort((a, b) => b.creadaEn.localeCompare(a.creadaEn));
    return (
      delCliente.find((s) => s.estado === "activa" || s.estado === "pago_fallido") ??
      delCliente.find((s) => s.estado === "cancelada") ??
      null
    );
  });
}
