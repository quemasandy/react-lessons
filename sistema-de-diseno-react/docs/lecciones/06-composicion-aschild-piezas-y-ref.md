# 06 · Composición: `asChild`, piezas compuestas y `ref` como prop

## Concepto

Un sistema maduro **compone** en lugar de acumular props. Tres patrones:

### 1. `asChild` (Slot)

`<Button asChild><a href="/pedidos">Pedidos</a></Button>` renderiza **un enlace** con estilos y comportamiento de botón. `Slot` de Radix fusiona props, clases, manejadores y `ref` en el único hijo. Evita la prop `as="a"` y sus problemas de tipos, y evita anidar `<button><a>` (HTML inválido).

Base UI resuelve lo mismo con `render={<a href="…" />}`, que también acepta una función `(props, state)`.

### 2. Piezas compuestas (compound components)

En vez de `<Dialog title="…" description="…" footer={…} />`, el sistema ofrece piezas: `Dialog`, `DialogTrigger`, `DialogContent`, `DialogTitle`, `DialogDescription`, `DialogFooter`. Cada pieza hace una cosa y comparten estado por contexto. Quien consume decide el orden, añade lo que necesita y no tienes que prever cada combinación.

Convención de este repo: **exportaciones con nombre** (`DialogTitle`), no un objeto (`Dialog.Title`). Las exportaciones con nombre se eliminan mejor del bundle y no fallan al usarse desde un React Server Component.

`Field` es una pieza compuesta hecha a mano: la raíz genera ids con `useId`, las piezas los leen con `use(Contexto)` y `FieldControl` usa `Slot` para inyectarlos en **cualquier** control (Input, SelectTrigger, Checkbox).

### 3. `ref` como prop (React 19)

Hasta React 18 un componente necesitaba `forwardRef` para entregar la `ref` al DOM. En React 19 **`ref` es una prop más**: `ComponentProps<'button'>` ya la incluye y basta con esparcir `{...props}`. `Button.test.tsx` lo comprueba. Si mantienes un sistema que también soporta React 18, sigue usando `forwardRef`.

## Por qué lo hacen las empresas

- Radix, Base UI, Ark y React Aria están construidos así; shadcn/ui lo lleva a tu código.
- Chance Strickland (mantenedor de Radix) vincula el patrón por piezas a cómo piensa React: componer en vez de configurar.

## Dónde está en este repo

- `src/components/Button/Button.tsx`: `asChild` con `Slot`.
- `src/components/Field/Field.tsx`: raíz, contexto, error claro si una pieza va suelta y `Slot` en `FieldControl`.
- `src/components/Dialog/Dialog.tsx`, `Select.tsx`, `Tabs.tsx`: piezas sobre Radix.

## Ejercicio

1. En `Dialog.stories.tsx` cambia `<DialogTrigger asChild><Button …>` por `<DialogTrigger><Button …>`. → React avisa en la consola de que un `<button>` no puede ir dentro de otro `<button>`: es HTML inválido y el lector de pantalla anuncia dos controles. Vuelve a `asChild`.
2. Crea `Card` con piezas `Card`, `CardHeader`, `CardTitle`, `CardContent`, `CardFooter` (solo HTML y clases con tokens). Expórtalo en `src/index.ts`. → Úsalo en `Patrones/Ajustes de cobro` en lugar del `<section>` manual.
3. Reto: haz que `FieldControl` también funcione con `Checkbox`. Pista: `Checkbox` necesita estar junto a su `FieldLabel` en una fila; piensa qué cambia en la maquetación, no en el contexto.

## Para la entrevista

«Prefiero composición a props: piezas compuestas que comparten estado por contexto y `asChild` para cambiar el elemento sin perder comportamiento. En React 19 la ref es una prop, así que ya no necesito forwardRef.»
