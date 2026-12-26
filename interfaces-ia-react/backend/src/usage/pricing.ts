import type { TokenUsage } from '../llm/llm-provider.js';

// Precios en dólares por millón de tokens, leídos de backend/.env.
export interface Prices {
  inputPerMillionUsd: number;
  outputPerMillionUsd: number;
}

// Costo estimado de una corrida. Con precios en 0 (plan gratuito) da 0.
export function estimateCostUsd(usage: TokenUsage, prices: Prices): number {
  const cost =
    (usage.promptTokens * prices.inputPerMillionUsd +
      usage.completionTokens * prices.outputPerMillionUsd) /
    1_000_000;
  // Redondea a 6 decimales para no mostrar ruido de punto flotante.
  return Math.round(cost * 1_000_000) / 1_000_000;
}

// Estimación de tokens cuando el proveedor no los informa:
// unos 4 caracteres por token es la regla habitual. Es aproximada.
export function estimateTokens(text: string): number {
  return text.length === 0 ? 0 : Math.ceil(text.length / 4);
}
