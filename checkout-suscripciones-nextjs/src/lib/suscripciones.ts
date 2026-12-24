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

function sumarUnMes(desde = new Date()) {
  const fin = new Date(desde);
  fin.setMonth(fin.getMonth() + 1);
  return fin.toISOString();
}

// El proveedor confirmó el pago: la suscripción pasa a activa.
export async function activarSuscripcion(
  suscripcionId: string,
  datosProveedor: { idEnProveedor?: string; periodoTerminaEn?: string } = {},
) {
  await transaccion((datos) => {
    const s = datos.suscripciones.find((x) => x.id === suscripcionId);
    if (!s || s.estado === "cancelada") return;
    s.estado = "activa";
    s.idEnProveedor = datosProveedor.idEnProveedor ?? s.idEnProveedor;
    s.periodoTerminaEn = datosProveedor.periodoTerminaEn ?? sumarUnMes();
    s.actualizadaEn = ahora();
  });
}

export async function marcarPagoFallido(suscripcionId: string) {
  await transaccion((datos) => {
    const s = datos.suscripciones.find((x) => x.id === suscripcionId);
    if (!s || s.estado === "cancelada") return;
    s.estado = "pago_fallido";
    s.actualizadaEn = ahora();
  });
}
