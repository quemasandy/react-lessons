import "server-only";
import { randomUUID } from "node:crypto";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import type { PlanId } from "@/data/planes";

// "Base de datos" de aprendizaje: un archivo JSON en .data/db.json.
// Sirve para entender el flujo sin instalar nada. En producción usarías
// Postgres (por ejemplo con Prisma o Drizzle): la forma de los datos es la misma.

export type Cliente = {
  id: string;
  nombre: string;
  correo: string;
  creadoEn: string;
};

export type EstadoSuscripcion =
  | "pendiente" // creada, esperando que el proveedor confirme el pago
  | "activa"
  | "pago_fallido"
  | "cancelada";

export type Suscripcion = {
  id: string;
  clienteId: string;
  planId: PlanId;
  estado: EstadoSuscripcion;
  proveedor: "simulado" | "stripe";
  idSesionPago?: string; // la sesión de checkout del proveedor
  idEnProveedor?: string; // el id de la suscripción en el proveedor
  cancelarAlFinalDelPeriodo: boolean;
  periodoTerminaEn?: string;
  // Fecha del último evento aplicado de cada grupo (ver aplicarEvento.ts).
  // (Puede ser un texto si el archivo lo escribió una versión anterior.)
  ultimoEventoEn?: Partial<Record<"pago" | "actualizacion", string>> | string;
  creadaEn: string;
  actualizadaEn: string;
};

export type SesionSimulada = {
  id: string;
  suscripcionId: string;
  montoCentavos: number;
  estado: "abierta" | "pagada" | "rechazada";
  creadaEn: string;
};

type Datos = {
  clientes: Cliente[];
  suscripciones: Suscripcion[];
  sesionesSimuladas: SesionSimulada[];
  // Ids de eventos de webhook ya procesados, para no aplicarlos dos veces.
  eventosProcesados: string[];
};

const vacia: Datos = {
  clientes: [],
  suscripciones: [],
  sesionesSimuladas: [],
  eventosProcesados: [],
};

const carpeta = process.env.DATA_DIR ?? path.join(process.cwd(), ".data");
const archivo = path.join(carpeta, "db.json");

async function leer(): Promise<Datos> {
  try {
    return { ...vacia, ...JSON.parse(await readFile(archivo, "utf8")) };
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return structuredClone(vacia);
    throw error;
  }
}

async function escribir(datos: Datos) {
  await mkdir(carpeta, { recursive: true });
  // Escribe a un archivo temporal y lo renombra: así nunca queda un JSON a medias.
  const temporal = `${archivo}.${randomUUID()}.tmp`;
  await writeFile(temporal, JSON.stringify(datos, null, 2));
  await rename(temporal, archivo);
}

// Las escrituras se ponen en fila para que dos peticiones a la vez no se pisen
// (lo que en una base real resolvería una transacción).
let cola: Promise<unknown> = Promise.resolve();

export function transaccion<T>(cambio: (datos: Datos) => T | Promise<T>): Promise<T> {
  const resultado = cola.then(async () => {
    const datos = await leer();
    const valor = await cambio(datos);
    await escribir(datos);
    return valor;
  });
  cola = resultado.catch(() => undefined);
  return resultado;
}

export async function consultar<T>(lectura: (datos: Datos) => T): Promise<T> {
  await cola;
  return lectura(await leer());
}

export const ahora = () => new Date().toISOString();
export const nuevoId = (prefijo: string) => `${prefijo}_${randomUUID().replaceAll("-", "")}`;
