"use client";

import { useActionState } from "react";
import { Aviso } from "@/components/Aviso";
import { Campo } from "@/components/Campo";
import { ingresar, type EstadoAccion } from "../acciones";

export function FormularioIngreso() {
  const [estado, accion, pendiente] = useActionState(ingresar, {} as EstadoAccion);
  return (
    <form action={accion} className="tarjeta pila" noValidate>
      {estado.error && <Aviso tipo="error">{estado.error}</Aviso>}
      <Campo etiqueta="Correo" name="correo" type="email" autoComplete="email" required />
      <button type="submit" className="boton" disabled={pendiente}>
        {pendiente ? "Entrando…" : "Entrar"}
      </button>
    </form>
  );
}
