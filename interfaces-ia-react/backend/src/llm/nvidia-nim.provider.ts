import type { ChatChunk, ChatRequest, LlmProvider } from './llm-provider.js';
import { LlmProviderError } from './llm-provider.js';
import { readSseData } from './sse-parser.js';

// Opciones del proveedor de NVIDIA, leídas de las variables de entorno.
export interface NvidiaNimOptions {
  apiKey: string;
  baseUrl: string;
  model: string;
}

// Forma de cada trozo que manda NVIDIA (ChatCompletionChunk). Solo lo que usamos.
interface NimChunk {
  choices?: {
    delta?: { content?: string | null };
    finish_reason?: string | null;
  }[];
  usage?: {
    prompt_tokens?: number;
    completion_tokens?: number;
    total_tokens?: number;
  } | null;
}

// Proveedor que llama a la API alojada de NVIDIA NIM con fetch.
// Se usa fetch directo, sin SDK, porque la documentación de NVIDIA no confirma
// que el endpoint alojado sea compatible con el SDK de OpenAI.
export class NvidiaNimProvider implements LlmProvider {
  readonly name = 'nvidia-nim';

  constructor(private readonly options: NvidiaNimOptions) {}

  get model() {
    return this.options.model;
  }

  async *streamChat(
    request: ChatRequest,
    signal: AbortSignal,
  ): AsyncGenerator<ChatChunk> {
    let response: Response;
    try {
      response = await fetch(
        `${this.options.baseUrl.replace(/\/$/, '')}/chat/completions`,
        {
          method: 'POST',
          headers: {
            // La clave va solo en esta cabecera, desde el backend.
            Authorization: `Bearer ${this.options.apiKey}`,
            'Content-Type': 'application/json',
            Accept: 'text/event-stream',
          },
          body: JSON.stringify({
            model: this.options.model,
            messages: request.messages,
            // El tope de tokens de la corrida.
            max_tokens: request.maxOutputTokens,
            // Pide la respuesta en trozos, como Server-Sent Events.
            stream: true,
            // Pide el uso de tokens en el último trozo, si el modelo lo admite.
            stream_options: { include_usage: true },
          }),
          signal,
        },
      );
    } catch (error) {
      // Una cancelación del usuario no es un error del proveedor: se deja pasar.
      if (signal.aborted) throw error;
      throw new LlmProviderError('No se pudo conectar con NVIDIA NIM.');
    }

    if (!response.ok || !response.body) {
      throw new LlmProviderError(
        describeHttpError(response.status),
        response.status,
      );
    }

    for await (const data of readSseData(response.body)) {
      // NVIDIA cierra el stream con "data: [DONE]".
      if (data === '[DONE]') return;
      let chunk: NimChunk;
      try {
        chunk = JSON.parse(data) as NimChunk;
      } catch {
        // Un trozo que no es JSON se ignora en lugar de cortar toda la respuesta.
        continue;
      }
      const choice = chunk.choices?.[0];
      const text = choice?.delta?.content;
      if (text) yield { type: 'text', text };
      // finish_reason llega en el último trozo con texto: "stop" o "length".
      if (choice?.finish_reason === 'length')
        yield { type: 'finish', reason: 'length' };
      else if (choice?.finish_reason) yield { type: 'finish', reason: 'stop' };
      if (chunk.usage) {
        yield {
          type: 'usage',
          usage: {
            promptTokens: chunk.usage.prompt_tokens ?? 0,
            completionTokens: chunk.usage.completion_tokens ?? 0,
            totalTokens: chunk.usage.total_tokens ?? 0,
          },
        };
      }
    }
  }
}

// Traduce el código HTTP a un mensaje claro. Nunca incluye la clave ni la respuesta cruda.
export function describeHttpError(status: number): string {
  if (status === 401 || status === 403) {
    return 'NVIDIA rechazó la clave. Revisa NVIDIA_API_KEY en backend/.env.';
  }
  if (status === 404)
    return 'NVIDIA no encontró el modelo. Revisa NVIDIA_MODEL en backend/.env.';
  if (status === 429) {
    return 'NVIDIA respondió que se superó el límite de peticiones. Espera un momento y vuelve a lanzar.';
  }
  return `NVIDIA respondió con un error (${status}).`;
}
