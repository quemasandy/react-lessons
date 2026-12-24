"use client";

import { useActionState, useState } from "react";
import { Aviso } from "@/components/Aviso";
import { cancelarAhora, programarCancelacion, type EstadoAccion } from "./acciones";

export function Cancelacion({ programada, fechaFin }: { programada: boolean; fechaFin?: string }) {
  const [estadoProgramar, programar, programando] = useActionState(
    programarCancelacion.bind(null, !programada),
    {} as EstadoAccion,
  );
  const [estadoAhora, cancelar, cancelando] = useActionState(cancelarAhora, {} as EstadoAccion);
  // Estado local del componente: si el usuario ya pidió confirmar.
  const [confirmando, setConfirmando] = useState(false);
  const estado = estadoAhora.error || estadoAhora.exito ? estadoAhora : estadoProgramar;

  return (
    <section className="tarjeta pila">
      <h2>Cancelar</h2>
      {estado.error && <Aviso tipo="error">{estado.error}</Aviso>}
      {estado.exito && <Aviso tipo="exito">{estado.exito}</Aviso>}
      {programada ? (
        <p>Tu plan termina el {fechaFin} y no se renovará.</p>
      ) : (
        <p className="suave">Si cancelas al final del periodo, conservas el plan hasta el {fechaFin}.</p>
      )}
      <form action={programar}>
        <button type="submit" className="boton boton-secundario" disabled={programando}>
          {programada ? "Reanudar mi plan" : "Cancelar al final del periodo"}
        </button>
      </form>
      {confirmando ? (
        <form action={cancelar} className="pila">
          <p>Perderás el acceso de inmediato. ¿Seguro?</p>
          <p style={{ display: "flex", gap: "0.75rem" }}>
            <button type="submit" className="boton boton-peligro" disabled={cancelando}>
              {cancelando ? "Cancelando…" : "Sí, cancelar ahora"}
            </button>
            <button type="button" className="boton boton-secundario" onClick={() => setConfirmando(false)}>
              No, volver
            </button>
          </p>
        </form>
      ) : (
        <button type="button" className="boton boton-peligro" onClick={() => setConfirmando(true)}>
          Cancelar ahora
        </button>
      )}
    </section>
  );
}
