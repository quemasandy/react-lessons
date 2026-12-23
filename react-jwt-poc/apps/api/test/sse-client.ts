// Rol: cliente SSE mínimo para los tests: abre GET /api/events con fetch y parsea el text/event-stream.
// Capa: tooling de tests. (EventSource no existe en Node y además no permite mandar el header Authorization.)

export interface SseEvent {
  type: string;
  data: any;
}

export interface SseStream {
  status: number;
  next(type: string, timeoutMs?: number): Promise<SseEvent>;
  received: SseEvent[];
  ended: Promise<void>;
  close(): void;
}

export async function openSse(baseUrl: string, accessToken?: string): Promise<SseStream> {
  const abort = new AbortController();
  const res = await fetch(`${baseUrl}/api/events`, {
    headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : {},
    signal: abort.signal,
  });
  const received: SseEvent[] = [];
  const waiters: Array<{ type: string; resolve: (e: SseEvent) => void }> = [];

  const ended = (async () => {
    if (!res.ok || !res.body) return;
    const decoder = new TextDecoder();
    let buffer = '';
    try {
      for await (const chunk of res.body) {
        buffer += decoder.decode(chunk, { stream: true });
        // Cada evento SSE termina con una línea en blanco.
        let sep: number;
        while ((sep = buffer.indexOf('\n\n')) !== -1) {
          const block = buffer.slice(0, sep);
          buffer = buffer.slice(sep + 2);
          const fields = Object.fromEntries(
            block
              .split('\n')
              .filter((l) => l && !l.startsWith(':'))
              .map((l) => [l.slice(0, l.indexOf(':')), l.slice(l.indexOf(':') + 1).trim()]),
          );
          if (!fields.data) continue;
          const event = { type: fields.event ?? 'message', data: JSON.parse(fields.data) };
          received.push(event);
          const i = waiters.findIndex((w) => w.type === event.type);
          if (i !== -1) waiters.splice(i, 1)[0].resolve(event);
        }
      }
    } catch {
      // abortado por close()
    }
  })();

  return {
    status: res.status,
    received,
    ended,
    close: () => abort.abort(),
    next(type, timeoutMs = 2000) {
      const already = received.find((e) => e.type === type && !(e as any).consumed);
      if (already) {
        (already as any).consumed = true;
        return Promise.resolve(already);
      }
      return new Promise((resolve, reject) => {
        const timer = setTimeout(() => reject(new Error(`No llegó un evento "${type}" en ${timeoutMs} ms`)), timeoutMs);
        waiters.push({
          type,
          resolve: (e) => {
            clearTimeout(timer);
            (e as any).consumed = true;
            resolve(e);
          },
        });
      });
    },
  };
}
