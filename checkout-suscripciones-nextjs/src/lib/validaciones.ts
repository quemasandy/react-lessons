import { z } from "zod";

// Esquemas de validación compartidos. Zod valida en el servidor (la única
// validación en la que se puede confiar) y además nos da los tipos de TypeScript.

export const esquemaCheckout = z.object({
  planId: z.enum(["basico", "pro", "equipo"], {
    error: "Elige un plan válido.",
  }),
  nombre: z
    .string()
    .trim()
    .min(2, "Escribe tu nombre (al menos 2 letras).")
    .max(80, "El nombre es demasiado largo."),
  correo: z
    .string()
    .trim()
    .toLowerCase()
    .pipe(z.email("Escribe un correo válido, por ejemplo nombre@dominio.com.")),
});

export type DatosCheckout = z.infer<typeof esquemaCheckout>;

// Algoritmo de Luhn: el dígito verificador que traen todas las tarjetas.
// Detecta errores de tipeo antes de mandar nada al proveedor.
export function pasaLuhn(numero: string): boolean {
  let suma = 0;
  let duplicar = false;
  for (let i = numero.length - 1; i >= 0; i--) {
    let digito = Number(numero[i]);
    if (duplicar) {
      digito *= 2;
      if (digito > 9) digito -= 9;
    }
    suma += digito;
    duplicar = !duplicar;
  }
  return numero.length > 0 && suma % 10 === 0;
}

export function vencimientoEsFuturo(mmAa: string, hoy = new Date()): boolean {
  const [mm, aa] = mmAa.split("/").map(Number);
  // La tarjeta vale hasta el último día del mes indicado.
  const finDeMes = new Date(2000 + aa, mm, 1);
  return finDeMes > hoy;
}

export const esquemaTarjeta = z.object({
  titular: z.string().trim().min(2, "Escribe el nombre como aparece en la tarjeta."),
  numero: z
    .string()
    .transform((v) => v.replace(/[\s-]/g, ""))
    .pipe(
      z
        .string()
        .regex(/^\d{13,19}$/, "El número debe tener entre 13 y 19 dígitos.")
        .refine(pasaLuhn, "El número de tarjeta no es válido."),
    ),
  vencimiento: z
    .string()
    .trim()
    .regex(/^(0[1-9]|1[0-2])\/\d{2}$/, "Usa el formato MM/AA.")
    .refine((v) => vencimientoEsFuturo(v), "La tarjeta está vencida."),
  cvc: z.string().trim().regex(/^\d{3,4}$/, "El CVC tiene 3 o 4 dígitos."),
});

// Convierte los errores de Zod en { campo: "mensaje" } para mostrarlos en el formulario.
export function erroresPorCampo(error: z.ZodError): Record<string, string> {
  const errores: Record<string, string> = {};
  for (const issue of error.issues) {
    const campo = String(issue.path[0] ?? "formulario");
    errores[campo] ??= issue.message;
  }
  return errores;
}
