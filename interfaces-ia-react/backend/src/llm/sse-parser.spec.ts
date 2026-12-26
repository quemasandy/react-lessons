import { readSseData } from './sse-parser.js';

// Crea un ReadableStream que entrega los trozos tal cual, como llegarían por la red.
function streamOf(parts: string[]): ReadableStream<Uint8Array> {
  const encoder = new TextEncoder();
  return new ReadableStream({
    start(controller) {
      for (const part of parts) controller.enqueue(encoder.encode(part));
      controller.close();
    },
  });
}

async function collect(stream: ReadableStream<Uint8Array>) {
  const out: string[] = [];
  for await (const data of readSseData(stream)) out.push(data);
  return out;
}

describe('readSseData', () => {
  it('devuelve el contenido de cada línea data:', async () => {
    expect(await collect(streamOf(['data: uno\n\ndata: dos\n\n']))).toEqual([
      'uno',
      'dos',
    ]);
  });

  it('une líneas que llegan partidas en varios trozos', async () => {
    expect(await collect(streamOf(['da', 'ta: {"a":', '1}\n', '\n']))).toEqual([
      '{"a":1}',
    ]);
  });

  it('ignora comentarios y líneas que no son de datos', async () => {
    expect(
      await collect(streamOf([': keep-alive\nevent: x\ndata: ok\r\n'])),
    ).toEqual(['ok']);
  });

  it('respeta caracteres partidos entre trozos', async () => {
    // "ñ" ocupa dos bytes: se parte a propósito entre dos trozos.
    const bytes = new TextEncoder().encode('data: niño\n');
    const stream = new ReadableStream<Uint8Array>({
      start(controller) {
        controller.enqueue(bytes.slice(0, 9));
        controller.enqueue(bytes.slice(9));
        controller.close();
      },
    });
    expect(await collect(stream)).toEqual(['niño']);
  });

  it('lee una última línea sin salto final', async () => {
    expect(await collect(streamOf(['data: [DONE]']))).toEqual(['[DONE]']);
  });
});
