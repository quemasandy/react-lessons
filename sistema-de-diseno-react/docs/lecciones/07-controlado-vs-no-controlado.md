# 07 · Controlado vs no controlado

## Concepto

Todo componente con estado debe funcionar de dos maneras con **la misma API**:

| Modo | Props | Quién guarda el estado | Cuándo |
|---|---|---|---|
| No controlado | `defaultValue` / `defaultOpen` / `defaultPressed` | El componente | El padre solo quiere el valor inicial y enterarse de los cambios. |
| Controlado | `value` + `onValueChange` | El padre | El padre necesita validarlo, sincronizarlo con la URL, resetearlo o derivar otra cosa. |

Es el mismo contrato que `<input value>` frente a `<input defaultValue>`. Radix, Base UI y React Aria lo siguen en todos sus componentes (`open`/`defaultOpen`/`onOpenChange`, `checked`/`defaultChecked`/`onCheckedChange`…).

Reglas:

- **El modo se decide al montar y no cambia** (React avisa si un input pasa de no controlado a controlado). `useControllableState` lo fija con `useState(value !== undefined)`.
- **`onChange` se llama en ambos modos**: en controlado es la petición de cambio; si el padre no actualiza `value`, no cambia nada.
- **Nombres consistentes en todo el sistema**: `value`, `defaultValue`, `on…Change`. La consistencia es parte de la API.

## Por qué lo hacen las empresas

- Un formulario de pagos necesita controlar el selector de moneda (para recalcular el total); un filtro simple, no. Con un solo componente cubres ambos casos.
- Evita la explosión de componentes `SelectControlado`, `SelectSimple`…

## Dónde está en este repo

- `src/lib/useControllableState.ts`: el hook (unas 20 líneas).
- `src/components/ToggleButton/ToggleButton.tsx`: lo usa con `pressed` / `defaultPressed` / `onPressedChange`.
- `src/lib/useControllableState.test.tsx`: prueba los dos modos.
- Historias `ToggleButton → NoControlado` y `→ Controlado`.

## Ejercicio

1. En la historia `Controlado`, quita `onPressedChange={setActivo}`. → El botón deja de cambiar: el padre manda y no está escuchando.
2. Usa `useControllableState` para crear `Disclosure` (un botón que muestra u oculta contenido) con `open` / `defaultOpen` / `onOpenChange`, `aria-expanded` y `aria-controls`. → Escribe dos pruebas como las de `useControllableState.test.tsx`.
3. Reto: React Aria resuelve esto con `useControlledState`. Compara su firma con la de este repo y anota una diferencia.

## Para la entrevista

«Todos los componentes con estado aceptan value/defaultValue/onValueChange. Uso un hook que fija el modo al montar y avisa al padre en ambos modos. Es el mismo contrato de los inputs nativos y de Radix.»
