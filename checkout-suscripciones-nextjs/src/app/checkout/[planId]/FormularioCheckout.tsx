"use client";

import { useActionState } from "react";
import { Aviso } from "@/components/Aviso";
import { Campo } from "@/components/Campo";
import type { PlanId } from "@/data/planes";
import { iniciarCheckout, type EstadoCheckout } from "../acciones";

const estadoInicial: EstadoCheckout = {};

// Componente de cliente ("use client"): necesita estado y eventos del navegador.
// useActionState conecta el formulario con la Server Action y nos da:
// el último estado devuelto, la acción para <form action> y si está pendiente.
export function FormularioCheckout({ planId }: { planId: PlanId }) {
  const [estado, accion, pendiente] = useActionState(iniciarCheckout, estadoInicial);

  return (
    <form action={accion} className="tarjeta pila" noValidate>
      <input type="hidden" name="planId" value={planId} />
      {estado.mensaje && <Aviso tipo="error">{estado.mensaje}</Aviso>}
      <Campo
        etiqueta="Nombre"
        name="nombre"
        autoComplete="name"
        required
        defaultValue={estado.valores?.nombre}
        error={estado.errores?.nombre}
      />
      <Campo
        etiqueta="Correo"
        name="correo"
        type="email"
        autoComplete="email"
        required
        defaultValue={estado.valores?.correo}
        error={estado.errores?.correo}
        ayuda="Es ficticio: no enviamos correos."
      />
      <button type="submit" className="boton" disabled={pendiente}>
        {pendiente ? "Preparando el pago…" : "Continuar al pago"}
      </button>
    </form>
  );
}
