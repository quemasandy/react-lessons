// Catálogo de planes de ejemplo. En una app real vendría de una base de datos
// o del proveedor de pagos; aquí es un archivo local para aprender la UI primero.

export type PlanId = "basico" | "pro" | "equipo";

export type Plan = {
  id: PlanId;
  nombre: string;
  descripcion: string;
  // Los montos de dinero se guardan en la unidad mínima (centavos) para evitar
  // errores de punto flotante: 9.99 USD es 999.
  precioMensualCentavos: number;
  moneda: "USD";
  caracteristicas: string[];
  destacado?: boolean;
};

export const planes: Plan[] = [
  {
    id: "basico",
    nombre: "Básico",
    descripcion: "Para probar el servicio por tu cuenta.",
    precioMensualCentavos: 900,
    moneda: "USD",
    caracteristicas: ["1 usuario", "5 proyectos", "Soporte por correo"],
  },
  {
    id: "pro",
    nombre: "Pro",
    descripcion: "Para profesionales que lo usan a diario.",
    precioMensualCentavos: 2900,
    moneda: "USD",
    caracteristicas: [
      "1 usuario",
      "Proyectos ilimitados",
      "Reportes avanzados",
      "Soporte prioritario",
    ],
    destacado: true,
  },
  {
    id: "equipo",
    nombre: "Equipo",
    descripcion: "Para equipos pequeños que colaboran.",
    precioMensualCentavos: 7900,
    moneda: "USD",
    caracteristicas: [
      "Hasta 10 usuarios",
      "Proyectos ilimitados",
      "Permisos por rol",
      "Soporte prioritario",
    ],
  },
];

export function buscarPlan(id: string): Plan | undefined {
  return planes.find((plan) => plan.id === id);
}

export function formatearPrecio(centavos: number, moneda: Plan["moneda"]) {
  return new Intl.NumberFormat("es-EC", {
    style: "currency",
    currency: moneda,
  }).format(centavos / 100);
}
