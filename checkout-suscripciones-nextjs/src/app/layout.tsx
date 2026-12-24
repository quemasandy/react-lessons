import type { Metadata } from "next";
import { Encabezado } from "@/components/Encabezado";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Checkout con suscripciones",
    template: "%s · Checkout con suscripciones",
  },
  description:
    "Proyecto de aprendizaje: checkout con suscripciones en Next.js (App Router).",
};

// El layout raíz envuelve TODAS las páginas. Se mantiene montado al navegar
// entre rutas, así que el encabezado no se vuelve a renderizar en cada clic.
export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es">
      <body>
        <Encabezado />
        {children}
      </body>
    </html>
  );
}
