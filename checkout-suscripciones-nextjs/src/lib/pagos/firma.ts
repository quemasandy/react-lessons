import { createHmac, timingSafeEqual } from "node:crypto";

// Firma de webhooks al estilo de Stripe: la cabecera trae "t=<segundos>,v1=<hmac>".
// El HMAC-SHA256 se calcula sobre "<t>.<cuerpo crudo>" con un secreto compartido.
// Verificar la firma prueba que el evento lo mandó el proveedor y que nadie
// cambió el cuerpo; la marca de tiempo evita que alguien lo reenvíe más tarde.

export class ErrorDeFirma extends Error {}

const calcular = (cuerpo: string, secreto: string, t: number) =>
  createHmac("sha256", secreto).update(`${t}.${cuerpo}`, "utf8").digest("hex");

export function firmar(cuerpo: string, secreto: string, t = Math.floor(Date.now() / 1000)) {
  return `t=${t},v1=${calcular(cuerpo, secreto, t)}`;
}

export function verificarFirma(
  cuerpo: string,
  cabecera: string | null,
  secreto: string,
  { ahora = Math.floor(Date.now() / 1000), toleranciaSegundos = 300 } = {},
) {
  if (!cabecera) throw new ErrorDeFirma("Falta la cabecera de firma.");
  const partes = cabecera.split(",").map((p) => p.trim().split("=") as [string, string]);
  const t = Number(partes.find(([k]) => k === "t")?.[1]);
  const firmas = partes.filter(([k]) => k === "v1").map(([, v]) => v);
  if (!Number.isInteger(t) || firmas.length === 0) {
    throw new ErrorDeFirma("La cabecera de firma no tiene el formato esperado.");
  }
  if (Math.abs(ahora - t) > toleranciaSegundos) {
    throw new ErrorDeFirma("La firma es demasiado antigua.");
  }
  const esperada = Buffer.from(calcular(cuerpo, secreto, t), "hex");
  // timingSafeEqual compara en tiempo constante para no filtrar pistas por cronometraje.
  const valida = firmas.some((f) => {
    const recibida = Buffer.from(f, "hex");
    return recibida.length === esperada.length && timingSafeEqual(recibida, esperada);
  });
  if (!valida) throw new ErrorDeFirma("La firma no coincide.");
}
