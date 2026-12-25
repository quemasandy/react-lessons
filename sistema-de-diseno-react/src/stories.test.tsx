// Utilidades de Vitest.
import { describe, expect, it } from 'vitest'
// Historias portables: usan las historias de Storybook como pruebas de Vitest.
import { composeStories, setProjectAnnotations } from '@storybook/react'
// Limpieza entre historias.
import { cleanup } from '@testing-library/react'
// Configuración global de Storybook (decoradores, tema, proveedor de avisos).
import * as preview from '../.storybook/preview'
// Análisis de accesibilidad.
import { violacionesA11y } from './test/axe'

// Aplica los decoradores y parámetros de preview.tsx, como en el navegador.
setProjectAnnotations(preview)

// Carga todos los archivos de historias de una vez.
const modulos = import.meta.glob<Parameters<typeof composeStories>[0]>('./**/*.stories.tsx', { eager: true })

// Un bloque por archivo de historias.
describe.each(Object.entries(modulos))('%s', (_ruta, modulo) => {
  // Convierte cada historia exportada en un componente ejecutable.
  const historias = Object.entries(composeStories(modulo)) as [string, { run: () => Promise<void> }][]
  // Una prueba por historia.
  it.each(historias)('%s: se renderiza, pasa su play y no tiene violaciones de accesibilidad', async (_nombre, Historia) => {
    // Renderiza y ejecuta la función play (las pruebas de interacción).
    await Historia.run()
    // axe sobre todo el documento, porque diálogos y avisos viven en portales.
    expect(await violacionesA11y(document.body)).toEqual([])
    // Limpia para la siguiente historia.
    cleanup()
  // Cierre de la prueba.
  })
// Cierre del bloque.
})
