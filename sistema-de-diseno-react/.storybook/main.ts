// Tipo de la configuración de Storybook para React con Vite.
import type { StorybookConfig } from '@storybook/react-vite'

// Configuración principal de Storybook: dónde están las historias y qué complementos usa.
const config: StorybookConfig = {
  // Marco: React con el builder de Vite (reutiliza vite.config.ts, incluido Tailwind).
  framework: '@storybook/react-vite',
  // Páginas MDX de principios y luego las historias de cada componente.
  stories: ['../src/docs/**/*.mdx', '../src/**/*.stories.@(ts|tsx)'],
  // Complementos.
  addons: [
    // Documentación automática (autodocs) y páginas MDX.
    '@storybook/addon-docs',
    // Panel de accesibilidad con axe-core en cada historia.
    '@storybook/addon-a11y',
  // Cierre de addons.
  ],
// Cierre de config.
}

// Exporta la configuración.
export default config
