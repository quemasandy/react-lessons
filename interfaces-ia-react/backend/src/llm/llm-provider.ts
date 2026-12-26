// Contrato que cumple cualquier proveedor de modelos.
// El resto del backend solo conoce esta interfaz, nunca a NVIDIA directamente.

// Un mensaje de la conversación, en el formato de chat que usan casi todos los proveedores.
export interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

// Lo que se le pide al proveedor en una corrida.
export interface ChatRequest {
  messages: ChatMessage[];
  // Tope de tokens de salida. Cada proveedor lo traduce a su propio parámetro.
  maxOutputTokens: number;
}

// Tokens usados en la corrida, si el proveedor los informa.
export interface TokenUsage {
  promptTokens: number;
  completionTokens: number;
  totalTokens: number;
}

// Un trozo de la respuesta: texto nuevo, el uso de tokens, o por qué terminó.
export type ChatChunk =
  | { type: 'text'; text: string }
  | { type: 'usage'; usage: TokenUsage }
  // "length" significa que la respuesta se cortó al llegar al tope de tokens.
  | { type: 'finish'; reason: 'stop' | 'length' };

export interface LlmProvider {
  // Nombre corto del proveedor, para mostrarlo y para la monitorización.
  readonly name: string;
  // Modelo que responde, para mostrarlo en la pantalla.
  readonly model: string;
  // Envía la conversación y devuelve los trozos a medida que llegan.
  // La señal permite cancelar la llamada si el usuario detiene la corrida.
  streamChat(
    request: ChatRequest,
    signal: AbortSignal,
  ): AsyncIterable<ChatChunk>;
}

// Token de inyección: los providers que no son clases necesitan uno.
export const LLM_PROVIDER = Symbol('LLM_PROVIDER');

// Error del proveedor con un mensaje que se puede mostrar al usuario.
export class LlmProviderError extends Error {
  constructor(
    message: string,
    // Código HTTP que devolvió el proveedor, si hubo uno.
    readonly status?: number,
  ) {
    super(message);
    this.name = 'LlmProviderError';
  }
}
