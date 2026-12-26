# 09 · Accesibilidad: teclado, foco, ARIA y contraste

## Concepto

La accesibilidad de un sistema se decide **una vez, en los componentes**. Cinco frentes:

1. **Teclado**: todo se puede hacer sin ratón. Los patrones (flechas en pestañas, Espacio en casillas, Escape en diálogos, búsqueda por letra en selectores) vienen de las ARIA Authoring Practices; las primitivas headless los implementan.
2. **Foco**: siempre visible (`focus-visible:ring-2 ring-focus`, WCAG 2.4.7), en orden lógico, atrapado dentro de un modal y **devuelto** al disparador al cerrarlo (WCAG 2.4.3).
3. **Nombre, rol y estado**: cada control tiene nombre accesible (texto, `<label>`, `aria-label`), un rol correcto y su estado expuesto (`aria-pressed`, `aria-checked`, `aria-invalid`, `aria-selected`).
   - **Primera regla de ARIA**: si existe un elemento HTML nativo, úsalo. Un `role` inventado es peor que ninguno.
4. **Contraste**: 4.5:1 para texto normal, 3:1 para texto grande y para bordes de controles y foco (WCAG 1.4.3 y 1.4.11). Se mide sobre los **tokens**, en ambos temas.
5. **Movimiento y canales**: `prefers-reduced-motion` respeta a quien pide menos movimiento; el color nunca es el único canal (la insignia dice «Rechazado»).

### Automatizado no es suficiente

axe-core detecta solo una parte de los problemas de WCAG (Storybook habla de «hasta el 57 %»). Lo demás exige probar con teclado y con un lector de pantalla real.

## Por qué lo hacen las empresas

- Las regulaciones (European Accessibility Act desde junio de 2025, ADA en Estados Unidos) convierten la accesibilidad en requisito legal para productos digitales.
- Arreglarla en el sistema la arregla en todas las pantallas.

## Dónde está en este repo

| Qué | Dónde |
|---|---|
| Contraste de cada par de tokens en ambos temas | `src/tokens.test.ts` |
| axe en cada historia, dentro de Vitest | `src/stories.test.tsx` + `src/test/axe.ts` |
| axe en el navegador, con falla como error | addon a11y + `parameters.a11y.test = 'error'` en `.storybook/preview.tsx` |
| Foco atrapado y devuelto | historia `Dialog → Confirmación` (función `play`) |
| Teclado en pestañas y casillas | historias `Tabs → PorDefecto` y `Checkbox → SinMarcar` |
| Reglas de JSX accesible al escribir código | `.oxlintrc.json` (plugin `jsx-a11y`) |
| Movimiento reducido | `src/styles/index.css` |

## Ejercicio

1. Cambia en `light.json5` `color.fg.muted` de `gray.600` a `gray.400`. → `npm test` falla en «color.fg.muted sobre color.bg.surface ≥ 4.5:1». Vuelve a `gray.600`.
2. Quita `aria-label="Añadir"` del botón de solo icono en `Button.stories.tsx`. → La prueba de esa historia falla con `button-name`.
3. Activa VoiceOver (Cmd+F5 en macOS) y recorre `Patrones → Ajustes de cobro` solo con teclado. Anota cada cosa que el lector anuncia de forma confusa. → Esa lista es el trabajo manual que ninguna herramienta te da.

## Para la entrevista

«La accesibilidad la resuelvo en el sistema: primitivas con patrones de teclado correctos, foco visible y gestionado, nombres accesibles obligatorios y contraste medido sobre los tokens en cada tema. Automatizo axe en Storybook y en las pruebas, y sé que eso cubre solo una parte; el resto lo pruebo con lector de pantalla.»
