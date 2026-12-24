import type { Metadata } from "next";
import Link from "next/link";
import { FormularioIngreso } from "./FormularioIngreso";

export const metadata: Metadata = { title: "Entrar" };

// app/cuenta/ingresar/page.tsx → /cuenta/ingresar. Las carpetas anidadas
// crean rutas anidadas.
export default function PaginaIngresar() {
  return (
    <main className="pila" style={{ maxWidth: 440 }}>
      <h1>Entrar a tu cuenta</h1>
      <p className="suave">
        Demo de aprendizaje: basta con el correo que usaste al pagar. Una app real pediría una contraseña o un
        enlace por correo.
      </p>
      <FormularioIngreso />
      <p className="suave">
        ¿Aún no tienes cuenta? <Link href="/planes">Elige un plan</Link>.
      </p>
    </main>
  );
}
