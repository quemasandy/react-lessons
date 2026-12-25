# 05 · Anatomía de un componente: variantes con `cva` y `cn`

## Concepto

Un componente del sistema tiene siempre la misma anatomía:

1. **Props nativas completas** (`ComponentProps<'button'>`): quien lo usa puede pasar `onClick`, `aria-*`, `form`, `ref`… sin que tengas que declararlas.
2. **Una receta de variantes** con `cva`: clases base + un mapa por eje (`variant`, `size`) + valores por defecto. El tipo de las variantes se deriva con `VariantProps`, nunca se escribe dos veces.
3. **`cn(receta(...), className)`**: la clase del consumidor va al final y gana en conflictos.
4. **`data-slot`**: un nombre estable para depurar, probar y escribir estilos de integración sin depender de clases.
5. **Valores seguros por defecto**: `type="button"` para no enviar formularios sin querer.

Diseña los **ejes por intención**, no por apariencia: `variant="destructive"` dice qué hace; `color="red"` solo dice cómo se ve y obliga a cada equipo a decidir.

`cva` también tiene `compoundVariants` (clases cuando se cumplen varias condiciones a la vez). Para componentes de varias partes, `tailwind-variants` añade *slots*, el equivalente de las *slot recipes* de Chakra y Panda.

## Por qué lo hacen las empresas

- Las variantes son **la API pública visual**. Si mañana cambia el aspecto de `secondary`, nadie toca su código.
- Derivar tipos de la receta elimina una fuente clásica de errores: tipos y estilos desincronizados.
- Murphy Trueman recomienda tratar los componentes como una API: estados explícitos, errores estructurados, avisos de deprecación que nombran el reemplazo.

## Dónde está en este repo

- `src/components/Button/Button.tsx`: la receta completa, `asChild` y la variante deprecada `danger`.
- `src/components/Badge/Badge.tsx`: un eje `tone` que comunica estado.
- `src/components/ToggleButton/ToggleButton.tsx`: reutiliza `buttonVariants` para que un componente nuevo se vea de la familia sin duplicar clases.

## Ejercicio

1. Añade a `buttonVariants` el eje `fullWidth: { true: 'w-full' }`. → TypeScript ya ofrece `fullWidth` en `<Button>` sin que escribas el tipo.
2. Añade un `compoundVariants` que haga `size="sm"` + `variant="link"` sin relleno horizontal (`px-0`). → En Storybook, el enlace pequeño queda alineado con el texto.
3. Escribe la historia `AnchoCompleto` en `Button.stories.tsx`. → Aparece en Storybook y `npm test` la ejecuta con axe.

## Para la entrevista

«Cada componente extiende las props nativas, define sus variantes con cva, deriva los tipos con VariantProps y deja que `className` gane con tailwind-merge. Las variantes se nombran por intención, no por color.»
