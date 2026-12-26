// Lee un stream de Server-Sent Events y devuelve el contenido de cada línea "data:".
// NVIDIA responde así cuando se pide stream: true. Un trozo de red puede cortar
// una línea por la mitad, por eso se guarda lo que sobra hasta el siguiente trozo.
export async function* readSseData(
  body: ReadableStream<Uint8Array>,
): AsyncGenerator<string> {
  // Convierte bytes a texto respetando caracteres que llegan partidos (tildes, emojis).
  const decoder = new TextDecoder();
  const reader = body.getReader();
  // Texto recibido que todavía no forma una línea completa.
  let pending = '';

  try {
    while (true) {
      const { value, done } = await reader.read();
      // stream: true le dice al decoder que pueden venir más bytes.
      pending += decoder.decode(value, { stream: !done });

      // Procesa todas las líneas completas que haya hasta ahora.
      let newline = pending.indexOf('\n');
      while (newline !== -1) {
        const line = pending.slice(0, newline).replace(/\r$/, '');
        pending = pending.slice(newline + 1);
        // Solo interesan las líneas de datos; los comentarios y vacías se ignoran.
        if (line.startsWith('data:')) yield line.slice(5).trimStart();
        newline = pending.indexOf('\n');
      }

      if (done) break;
    }
    // Una última línea sin salto final también cuenta.
    const last = pending.trim();
    if (last.startsWith('data:')) yield last.slice(5).trimStart();
  } finally {
    // Libera el stream aunque quien lee se detenga antes de tiempo.
    reader.releaseLock();
  }
}
