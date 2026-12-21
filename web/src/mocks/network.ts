const event = 'latitude:simulation'
const errorKey = 'latitude-error'
const delayKey = 'latitude-delay'

export const isFailurePending = () => localStorage.getItem(errorKey) === 'once'
export function scheduleFailure(enabled: boolean) {
  if (enabled) localStorage.setItem(errorKey, 'once')
  else localStorage.removeItem(errorKey)
  window.dispatchEvent(new Event(event))
}
export function getDelay() {
  const value = Number(localStorage.getItem(delayKey) ?? import.meta.env.VITE_LATENCY_MS ?? 170)
  return Number.isFinite(value) ? Math.min(3000, Math.max(0, value)) : 170
}
export function setDelay(value: number) {
  localStorage.setItem(delayKey, String(value))
  window.dispatchEvent(new Event(event))
}
// El evento storage solo avisa a las otras pestañas. Este evento local
// también actualiza el control cuando un handler consume un fallo pendiente.
export function subscribeNetwork(listener: () => void) {
  window.addEventListener(event, listener)
  window.addEventListener('storage', listener)
  return () => {
    window.removeEventListener(event, listener)
    window.removeEventListener('storage', listener)
  }
}
