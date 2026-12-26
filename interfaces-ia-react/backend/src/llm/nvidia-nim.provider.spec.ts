import { LlmProviderError } from './llm-provider.js';
import { NvidiaNimProvider } from './nvidia-nim.provider.js';

const options = {
  apiKey: 'clave-de-prueba',
  baseUrl: 'https://integrate.api.nvidia.com/v1',
  model: 'nvidia/modelo-de-prueba',
};

// Respuesta SSE como la documenta NVIDIA: trozos ChatCompletionChunk y [DONE] al final.
function sseResponse(lines: string[], status = 200): Response {
  const encoder = new TextEncoder();
  const body = new ReadableStream<Uint8Array>({
    start(controller) {
      for (const line of lines) controller.enqueue(encoder.encode(line));
      controller.close();
    },
  });
  return new Response(body, {
    status,
    headers: { 'Content-Type': 'text/event-stream' },
  });
}

const chunk = (content: string) =>
  `data: ${JSON.stringify({ choices: [{ delta: { content } }] })}\n\n`;

describe('NvidiaNimProvider', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('pide streaming con la clave en la cabecera y devuelve el texto por trozos', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValue(
        sseResponse([
          chunk('Hola'),
          chunk(', mundo'),
          `data: ${JSON.stringify({ choices: [], usage: { prompt_tokens: 3, completion_tokens: 2, total_tokens: 5 } })}\n\n`,
          'data: [DONE]\n\n',
        ]),
      );
    vi.stubGlobal('fetch', fetchMock);

    const provider = new NvidiaNimProvider(options);
    const chunks = [];
    for await (const c of provider.streamChat(
      { messages: [{ role: 'user', content: 'hola' }], maxOutputTokens: 50 },
      new AbortController().signal,
    )) {
      chunks.push(c);
    }

    expect(chunks).toEqual([
      { type: 'text', text: 'Hola' },
      { type: 'text', text: ', mundo' },
      {
        type: 'usage',
        usage: { promptTokens: 3, completionTokens: 2, totalTokens: 5 },
      },
    ]);

    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe('https://integrate.api.nvidia.com/v1/chat/completions');
    expect((init.headers as Record<string, string>).Authorization).toBe(
      'Bearer clave-de-prueba',
    );
    const sent = JSON.parse(init.body as string);
    expect(sent).toMatchObject({
      model: 'nvidia/modelo-de-prueba',
      stream: true,
      max_tokens: 50,
    });
  });

  it('traduce un 429 a un mensaje claro sin exponer la clave', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(new Response('demasiadas', { status: 429 })),
    );
    const provider = new NvidiaNimProvider(options);
    const run = async () => {
      for await (const _ of provider.streamChat(
        { messages: [], maxOutputTokens: 50 },
        new AbortController().signal,
      )) {
        // no debería llegar nada
      }
    };
    await expect(run()).rejects.toThrow(LlmProviderError);
    await expect(run()).rejects.toThrow(/límite de peticiones/);
    await expect(run()).rejects.not.toThrow(/clave-de-prueba/);
  });

  it('ignora trozos que no son JSON', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(sseResponse(['data: basura\n\n', chunk('ok')])),
    );
    const provider = new NvidiaNimProvider(options);
    const texts: string[] = [];
    for await (const c of provider.streamChat(
      { messages: [], maxOutputTokens: 50 },
      new AbortController().signal,
    )) {
      if (c.type === 'text') texts.push(c.text);
    }
    expect(texts).toEqual(['ok']);
  });

  it('avisa cuando NVIDIA corta la respuesta por el tope de tokens', async () => {
    const lastChunk = `data: ${JSON.stringify({ choices: [{ delta: { content: ' fin' }, finish_reason: 'length' }] })}\n\n`;
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(sseResponse([chunk('texto'), lastChunk])),
    );
    const provider = new NvidiaNimProvider(options);
    const chunks = [];
    for await (const c of provider.streamChat(
      { messages: [], maxOutputTokens: 2 },
      new AbortController().signal,
    )) {
      chunks.push(c);
    }
    expect(chunks.at(-1)).toEqual({ type: 'finish', reason: 'length' });
  });
});
