// EventSource falso para las pruebas: jsdom no trae uno, y así la prueba
// decide qué eventos llegan y cuándo, como si fuera el backend.
type Listener = (event: MessageEvent<string> | Event) => void

export class FakeEventSource {
  // Todas las instancias creadas, para que la prueba encuentre la última.
  static instances: FakeEventSource[] = []

  readonly url: string
  closed = false
  private listeners = new Map<string, Listener[]>()

  constructor(url: string) {
    this.url = url
    FakeEventSource.instances.push(this)
  }

  addEventListener(type: string, listener: Listener) {
    this.listeners.set(type, [...(this.listeners.get(type) ?? []), listener])
  }

  close() {
    this.closed = true
  }

  // Simula un evento con nombre del backend, con su JSON en data.
  emit(type: string, data: unknown) {
    if (this.closed) return
    const event = new MessageEvent(type, { data: JSON.stringify(data) })
    for (const listener of this.listeners.get(type) ?? []) listener(event)
  }

  // Simula que se cae la conexión.
  fail() {
    for (const listener of this.listeners.get('error') ?? []) listener(new Event('error'))
  }

  static last(): FakeEventSource {
    const last = FakeEventSource.instances.at(-1)
    if (!last) throw new Error('No se abrió ningún EventSource')
    return last
  }
}
