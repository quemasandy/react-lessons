// Lo que devuelve GET /api/usage. El frontend tiene una copia en frontend/src/api/types.ts.

// Suma de un grupo de corridas.
export interface UsageTotals {
  runs: number;
  totalTokens: number;
  estimatedCostUsd: number;
}

export interface UsageSummary {
  // Lo usado hoy, contando desde la medianoche del servidor.
  today: UsageTotals;
  // Tope diario de tokens. 0 significa sin tope.
  dailyTokenBudget: number;
  // Tokens que quedan hoy, o null si no hay tope.
  remainingTokens: number | null;
  // "ok", "near" (80 % o más) o "over" (alcanzado: no se pueden lanzar más corridas hoy).
  budgetState: 'ok' | 'near' | 'over';
  // Tope de tokens de salida por corrida.
  runMaxOutputTokens: number;
  // Precios con los que se estima el costo.
  prices: { inputPerMillionUsd: number; outputPerMillionUsd: number };
  // Los últimos 14 días, del más viejo al más nuevo, incluidos los días sin corridas.
  byDay: (UsageTotals & { day: string })[];
  // Totales por skill, de la que más tokens usó a la que menos.
  bySkill: (UsageTotals & { skill: string })[];
}
