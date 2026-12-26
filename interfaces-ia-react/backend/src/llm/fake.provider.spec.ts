import { FakeProvider } from './fake.provider.js';
import type { ChatChunk } from './llm-provider.js';

async function collect(maxOutputTokens: number) {
  const chunks: ChatChunk[] = [];
  const request = {
    messages: [{ role: 'user' as const, content: 'hola' }],
    maxOutputTokens,
  };
  for await (const c of new FakeProvider(0).streamChat(
    request,
    new AbortController().signal,
  ))
    chunks.push(c);
  return chunks;
}

describe('FakeProvider', () => {
  it('responde palabra por palabra e informa los tokens', async () => {
    const chunks = await collect(1000);
    expect(chunks.filter((c) => c.type === 'text').length).toBeGreaterThan(5);
    expect(chunks.some((c) => c.type === 'usage')).toBe(true);
    expect(chunks.at(-1)).toEqual({ type: 'finish', reason: 'stop' });
  });

  it('corta la respuesta al llegar al tope de tokens', async () => {
    const chunks = await collect(3);
    expect(chunks.filter((c) => c.type === 'text')).toHaveLength(3);
    expect(chunks.at(-1)).toEqual({ type: 'finish', reason: 'length' });
  });
});
