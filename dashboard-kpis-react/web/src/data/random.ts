// Generador de números pseudoaleatorios con semilla (mulberry32): la misma semilla da siempre la misma serie.
export function createRandom(seed: number): () => number {
  // Estado interno de 32 bits que avanza en cada llamada.
  let state = seed >>> 0
  // Devuelve una función que entrega un número entre 0 (incluido) y 1 (excluido).
  return () => {
    // Avanza el estado con una constante impar.
    state = (state + 0x6d2b79f5) >>> 0
    // Mezcla los bits del estado.
    let t = Math.imul(state ^ (state >>> 15), 1 | state)
    // Segunda mezcla para repartir mejor los valores.
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    // Convierte los 32 bits en un decimal entre 0 y 1.
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  // Cierre de la función generadora.
  }
// Cierre de createRandom.
}

// Devuelve un factor de ruido alrededor de 1, por ejemplo entre 0,9 y 1,1 con spread 0,1.
export function jitter(random: () => number, spread: number): number {
  // Pasa de [0, 1) a [1 - spread, 1 + spread).
  return 1 + (random() * 2 - 1) * spread
// Cierre de jitter.
}
