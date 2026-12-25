// Tipo de la configuración de vista previa.
import type { Preview } from '@storybook/react-vite'
// Estilos del sistema: tokens, tema y utilidades.
import '../src/styles/index.css'
// Proveedor de avisos para que cualquier historia pueda llamar a useToast.
import { ToastProvider } from '../src/components/Toast/Toast'

// Configuración que se aplica a todas las historias.
const preview: Preview = {
  // Controles globales en la barra superior.
  globalTypes: {
    // Selector de tema.
    theme: {
      // Descripción del control.
      description: 'Tema del sistema',
      // Barra de herramientas.
      toolbar: {
        // Título del control.
        title: 'Tema',
        // Icono de Storybook.
        icon: 'mirror',
        // Opciones.
        items: [
          // Tema claro.
          { value: 'light', title: 'Claro' },
          // Tema oscuro.
          { value: 'dark', title: 'Oscuro' },
          // Ambos lado a lado para comparar.
          { value: 'both', title: 'Ambos' },
        // Cierre de items.
        ],
        // Cambia el título al elegir.
        dynamicTitle: true,
      // Cierre de toolbar.
      },
    // Cierre de theme.
    },
  // Cierre de globalTypes.
  },
  // Valor inicial de los controles globales.
  initialGlobals: { theme: 'light' },
  // Envoltorios de cada historia.
  decorators: [
    // Pone data-theme y el proveedor de avisos.
    (Story, contexto) => {
      // Tema elegido en la barra.
      const tema = contexto.globals.theme as 'light' | 'dark' | 'both'
      // El documento también cambia para que los portales (diálogos, selectores) hereden el tema.
      document.documentElement.dataset.theme = tema === 'both' ? 'light' : tema
      // Con «Ambos» se pinta la historia dos veces.
      if (tema === 'both') {
        // Dos columnas, cada una con su tema.
        return (
          // Rejilla de dos columnas.
          <div className="grid grid-cols-2">
            {/* Mitad clara. */}
            <div data-theme="light" className="bg-canvas p-6 text-fg"><ToastProvider><Story /></ToastProvider></div>
            {/* Mitad oscura. */}
            <div data-theme="dark" className="bg-canvas p-6 text-fg"><ToastProvider><Story /></ToastProvider></div>
          {/* Cierre de la rejilla. */}
          </div>
        // Cierre del return.
        )
      // Cierre del if.
      }
      // Un solo tema.
      return (
        // Contenedor con el tema y el lienzo.
        <div data-theme={tema} className="bg-canvas p-6 text-fg">
          {/* Proveedor de avisos. */}
          <ToastProvider>
            {/* La historia. */}
            <Story />
          {/* Cierre del proveedor. */}
          </ToastProvider>
        {/* Cierre del contenedor. */}
        </div>
      // Cierre del return.
      )
    // Cierre del decorador.
    },
  // Cierre de decorators.
  ],
  // Parámetros comunes.
  parameters: {
    // Sin márgenes de Storybook: el decorador ya pone los suyos.
    layout: 'fullscreen',
    // Controles: detecta colores y fechas por el nombre de la prop.
    controls: { matchers: { color: /(background|color)$/i, date: /Date$/i } },
    // Accesibilidad: una violación cuenta como fallo, no como aviso (estrategia «error» global).
    a11y: { test: 'error' },
  // Cierre de parameters.
  },
  // Activa la página de documentación automática para todos los componentes con la etiqueta autodocs.
  tags: ['autodocs'],
// Cierre de preview.
}

// Exporta la vista previa.
export default preview
