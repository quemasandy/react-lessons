import type { ReactNode } from "react";

export function Aviso({ tipo, children }: { tipo: "error" | "exito" | "info"; children: ReactNode }) {
  const color = tipo === "error" ? "var(--peligro)" : tipo === "exito" ? "var(--exito)" : "var(--acento)";
  return (
    <p role={tipo === "error" ? "alert" : "status"} className="tarjeta" style={{ borderColor: color, color }}>
      {children}
    </p>
  );
}
