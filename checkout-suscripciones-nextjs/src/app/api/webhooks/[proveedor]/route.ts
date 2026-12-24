import { ErrorDeFirma } from "@/lib/pagos/firma";
import { procesarEvento } from "@/lib/pagos/procesarEvento";
import { proveedorPorNombre } from "@/lib/pagos/proveedor";

// Route Handler: un archivo route.ts dentro de app/ es un endpoint HTTP
// (aquí, POST /api/webhooks/simulado o /api/webhooks/stripe).
// A diferencia de las Server Actions, lo puede llamar cualquier sistema externo.
export async function POST(request: Request, contexto: RouteContext<"/api/webhooks/[proveedor]">) {
  const { proveedor: nombre } = await contexto.params;
  const proveedor = proveedorPorNombre(nombre);
  if (!proveedor) return Response.json({ error: "Proveedor desconocido" }, { status: 404 });

  // El cuerpo CRUDO, tal como llegó: la firma se calcula sobre estos bytes.
  // Si lo parseáramos y volviéramos a serializar, la firma ya no coincidiría.
  const cuerpo = await request.text();

  let evento;
  try {
    evento = proveedor.interpretarWebhook(cuerpo, request.headers);
  } catch (error) {
    if (error instanceof ErrorDeFirma) {
      return Response.json({ error: error.message }, { status: 400 });
    }
    throw error;
  }

  // Respondemos 2xx también a los eventos que no usamos; si no, el proveedor
  // los reintentaría una y otra vez.
  if (!evento) return Response.json({ recibido: true, resultado: "ignorado" });

  const resultado = await procesarEvento(evento);
  return Response.json({ recibido: true, resultado });
}
