# 11 · Storybook como banco de trabajo y documentación

## Concepto

Storybook es tres cosas a la vez:

1. **Taller**: desarrollas cada componente aislado, en todos sus estados (incluido error, vacío, deshabilitado y cargando, no solo el caso feliz).
2. **Documentación viva**: `autodocs` genera una página por componente con su tabla de props y controles; las páginas MDX explican principios.
3. **Banco de pruebas**: cada historia es un caso de prueba. Las funciones `play` simulan a una persona; el addon a11y ejecuta axe; las pruebas visuales comparan capturas de cada historia.

Escribe **una historia por variante y por estado relevante**. Una historia es un contrato: si existe `Button → Destructive`, alguien se compromete a que se vea y funcione así.

### Formato de las historias (CSF)

```tsx
// Metadatos: título en el menú, componente y props por defecto.
const meta = { title: 'Componentes/Button', component: Button, args: { children: 'Guardar' } } satisfies Meta<typeof Button>
// Exporta los metadatos.
export default meta
// Cada export con nombre es una historia.
export const Destructive: StoryObj<typeof meta> = { args: { variant: 'destructive' } }
```

## Por qué lo hacen las empresas

- **Shopify Polaris** publicaba un Storybook por cada pull request para que diseño, producto y QA revisaran en el navegador.
- Desde Storybook 9 las pruebas de componentes con Vitest, accesibilidad y pruebas visuales están integradas. Storybook 10 es solo ESM. La 10.3 añadió un servidor MCP para que los agentes de IA lean historias y docs reales en lugar de inventar componentes. Este repo usa Storybook 11.
- Nathan Curtis genera historias desde especificaciones de Figma y usa la regresión visual contra esas historias como lista de pendientes.

## Dónde está en este repo

- `.storybook/main.ts`: historias, MDX y addons (docs y a11y).
- `.storybook/preview.tsx`: estilos, selector de tema (claro, oscuro y ambos), proveedor de avisos y `a11y.test = 'error'`.
- `src/**/*.stories.tsx`: una por componente; `src/patterns/` para pantallas completas.
- `src/docs/*.mdx`: Introducción, Tokens (lee el JSON generado y muestra los valores de ambos temas) y Accesibilidad.

```bash
# Storybook en http://localhost:6006 (genera los tokens antes).
npm run dev
# Versión estática en storybook-static/, lista para publicar.
npm run build-storybook
```

## Ejercicio

1. Añade a `Input.stories.tsx` la historia `ConPrefijo` (por ejemplo «USD» antes del campo). → Si necesitas tocar `Input` para lograrlo, apunta qué cambiaste: probablemente descubriste una variante nueva.
2. Compila y sirve la versión estática en tu equipo: `npm run build-storybook` y luego `python3 -m http.server 6007 -d storybook-static`. → En http://localhost:6007 ves exactamente lo que se publicaría, sin servidor de desarrollo.
3. Revisión visual manual: elige **Ambos** en la barra, cambia `radius.control` en `tokens/semantic/base.json5` a `{radius.lg}` y recorre los componentes. → Anota cuáles cambiaron: es el mismo trabajo que haría una herramienta de regresión visual, hecho a ojo.

## Para la entrevista

«Uso Storybook como fuente de verdad del comportamiento: una historia por variante y estado, autodocs, MDX para principios, funciones play para interacción y axe para accesibilidad. Las mismas historias corren como pruebas con Vitest.»
