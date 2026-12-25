// Motor de reglas de accesibilidad que también usa el addon a11y de Storybook.
import axe from 'axe-core'

// Ejecuta axe sobre un contenedor y devuelve las violaciones con un mensaje legible.
export async function violacionesA11y(contenedor: Element) {
  // Reglas de WCAG 2.0, 2.1 y 2.2 niveles A y AA.
  const resultado = await axe.run(contenedor, {
    // Etiquetas de reglas a ejecutar.
    runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] },
    // jsdom no calcula colores; el contraste lo comprueba tokens.test.ts con los valores reales.
    rules: { 'color-contrast': { enabled: false } },
  // Cierre de las opciones.
  })
  // Convierte cada violación en una línea «regla: descripción (n nodos)».
  return resultado.violations.map((v) => `${v.id}: ${v.help} (${v.nodes.length} nodos)`)
// Cierre de violacionesA11y.
}
