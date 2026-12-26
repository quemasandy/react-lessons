import type { ChatChunk, ChatRequest, LlmProvider } from './llm-provider.js';

// Proveedor de prueba: no llama a ningún servicio y no necesita clave.
// Sirve para correr el panel y las pruebas sin NVIDIA.
export class FakeProvider implements LlmProvider {
  readonly name = 'fake';
  readonly model = 'respuesta-de-prueba';

  constructor(
    // Pausa entre palabras, para que se note el streaming en la pantalla.
    private readonly delayMs = 40,
  ) {}

  async *streamChat(
    request: ChatRequest,
    signal: AbortSignal,
  ): AsyncGenerator<ChatChunk> {
    const answer = buildAnswer(request);
    // Separa en palabras conservando los espacios, para reenviarlas una a una.
    const all = answer.match(/\S+\s*/g) ?? [];
    // Una palabra cuenta como un token: si la respuesta pasa el tope, se corta.
    const pieces = all.slice(0, request.maxOutputTokens);
    for (const piece of pieces) {
      if (signal.aborted) return;
      if (this.delayMs > 0) await sleep(this.delayMs, signal);
      yield { type: 'text', text: piece };
    }
    // Un uso de tokens inventado y aproximado: una palabra cuenta como un token.
    const promptWords = request.messages.reduce(
      (n, m) => n + m.content.split(/\s+/).length,
      0,
    );
    yield {
      type: 'usage',
      usage: {
        promptTokens: promptWords,
        completionTokens: pieces.length,
        totalTokens: promptWords + pieces.length,
      },
    };
    yield {
      type: 'finish',
      reason: pieces.length < all.length ? 'length' : 'stop',
    };
  }
}

// Arma una respuesta que deja claro que es de prueba y repite lo que se pidió.
function buildAnswer(request: ChatRequest): string {
  const user =
    request.messages.filter((m) => m.role === 'user').at(-1)?.content ?? '';
  const preview = user.length > 120 ? `${user.slice(0, 120)}…` : user;
  return [
    'Esta es una respuesta de prueba: el backend no tiene una clave de NVIDIA configurada.',
    `Recibí tu encargo: "${preview}".`,
    'Con NVIDIA_API_KEY en backend/.env, aquí aparecería la respuesta real del modelo,',
    'llegando palabra por palabra igual que ahora.',
  ].join(' ');
}

// Espera unos milisegundos, o termina antes si la corrida se cancela.
function sleep(ms: number, signal: AbortSignal): Promise<void> {
  return new Promise((resolve) => {
    const timer = setTimeout(resolve, ms);
    signal.addEventListener(
      'abort',
      () => {
        clearTimeout(timer);
        resolve();
      },
      { once: true },
    );
  });
}
