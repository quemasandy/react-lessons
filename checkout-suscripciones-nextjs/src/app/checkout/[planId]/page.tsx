import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { buscarPlan, formatearPrecio, planes } from "@/data/planes";
import { FormularioCheckout } from "./FormularioCheckout";

// [planId] es un segmento dinámico: /checkout/basico, /checkout/pro, etc.
// generateStaticParams le dice a Next.js qué valores existen para
// generarlos en el build como páginas estáticas.
export function generateStaticParams() {
  return planes.map((plan) => ({ planId: plan.id }));
}

export async function generateMetadata({ params }: PageProps<"/checkout/[planId]">): Promise<Metadata> {
  const { planId } = await params;
  return { title: `Checkout ${buscarPlan(planId)?.nombre ?? ""}` };
}

export default async function PaginaCheckout({ params }: PageProps<"/checkout/[planId]">) {
  // En las versiones recientes, params es una Promesa.
  const { planId } = await params;
  const plan = buscarPlan(planId);
  if (!plan) notFound();

  return (
    <main className="pila" style={{ maxWidth: 520 }}>
      <p>
        <Link href="/planes" className="suave">
          ← Cambiar de plan
        </Link>
      </p>
      <h1>Plan {plan.nombre}</h1>
      <p className="suave">
        {formatearPrecio(plan.precioMensualCentavos, plan.moneda)} al mes. Pagas en el
        siguiente paso con una tarjeta de prueba.
      </p>
      {/* Server Component que renderiza un Client Component y le pasa props serializables */}
      <FormularioCheckout planId={plan.id} />
    </main>
  );
}
