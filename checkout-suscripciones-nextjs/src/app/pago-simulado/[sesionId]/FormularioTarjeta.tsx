"use client";

import { useActionState } from "react";
import { Aviso } from "@/components/Aviso";
import { Campo } from "@/components/Campo";
import { pagarSesionSimulada, type EstadoPago } from "./acciones";

export function FormularioTarjeta({ sesionId, monto }: { sesionId: string; monto: string }) {
  // .bind fija el primer argumento de la Server Action (el id de la sesión),
  // sin exponerlo como un campo editable del formulario.
  const pagar = pagarSesionSimulada.bind(null, sesionId);
  const [estado, accion, pendiente] = useActionState(pagar, {} as EstadoPago);

  return (
    <form action={accion} className="tarjeta pila" noValidate>
      {estado.mensaje && <Aviso tipo="error">{estado.mensaje}</Aviso>}
      <Campo etiqueta="Titular" name="titular" autoComplete="off" error={estado.errores?.titular} />
      <Campo
        etiqueta="Número de tarjeta"
        name="numero"
        inputMode="numeric"
        autoComplete="off"
        placeholder="4242 4242 4242 4242"
        error={estado.errores?.numero}
      />
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
        <Campo
          etiqueta="Vencimiento"
          name="vencimiento"
          placeholder="MM/AA"
          autoComplete="off"
          error={estado.errores?.vencimiento}
        />
        <Campo
          etiqueta="CVC"
          name="cvc"
          inputMode="numeric"
          autoComplete="off"
          placeholder="123"
          error={estado.errores?.cvc}
        />
      </div>
      <button type="submit" className="boton" disabled={pendiente}>
        {pendiente ? "Procesando…" : `Pagar ${monto}`}
      </button>
    </form>
  );
}
