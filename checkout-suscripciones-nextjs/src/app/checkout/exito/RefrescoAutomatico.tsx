"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

// Mientras el pago está pendiente, pide al servidor la página otra vez cada
// 2 segundos. router.refresh() vuelve a renderizar los Server Components
// sin perder el estado del navegador.
export function RefrescoAutomatico() {
  const router = useRouter();
  useEffect(() => {
    const intervalo = setInterval(() => router.refresh(), 2000);
    return () => clearInterval(intervalo);
  }, [router]);
  return null;
}
