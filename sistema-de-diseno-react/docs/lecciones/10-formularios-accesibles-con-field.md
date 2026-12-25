# 10 · Formularios accesibles con `Field`

## Concepto

El error de accesibilidad más común en formularios es **no enlazar** la etiqueta, la ayuda y el error con el control. Visualmente están juntos; para un lector de pantalla son textos sueltos.

El enlace correcto:

| Pieza | Atributo | Efecto |
|---|---|---|
| Etiqueta | `<label for="id-del-control">` | Da nombre al control; pulsarla lo enfoca. |
| Ayuda | `aria-describedby="id-ayuda"` en el control | Se lee después del nombre. |
| Error | `aria-describedby="id-ayuda id-error"` + `aria-invalid="true"` | Se anuncia como inválido y lee el motivo. |
| Error que aparece | `aria-live="polite"` | Se anuncia sin mover el foco. |

`Field` lo hace por ti:

```tsx
// Raíz: genera los ids y marca el campo como inválido.
<Field invalid={correoInvalido}>
  {/* Etiqueta: recibe htmlFor automáticamente. */}
  <FieldLabel>Correo</FieldLabel>
  {/* Control: recibe id, aria-describedby y aria-invalid. */}
  <FieldControl><Input type="email" /></FieldControl>
  {/* Ayuda: se registra al montarse. */}
  <FieldDescription>Llegarán aquí las facturas.</FieldDescription>
  {/* Error: solo si hace falta. */}
  {correoInvalido && <FieldError>Falta el dominio.</FieldError>}
{/* Cierre del campo. */}
</Field>
```

Detalles de implementación que importan:

- `useId` da ids estables entre servidor y cliente (sin errores de hidratación).
- La ayuda y el error **se registran** al montarse (`useLayoutEffect`) para que `aria-describedby` nunca apunte a un id que no existe.
- **Validar después de intentar enviar**, no al primer carácter. El patrón está en `Patrones → Ajustes de cobro`.
- `noValidate` en el `<form>` desactiva las burbujas nativas para mostrar mensajes del sistema, que sí son accesibles y traducibles.

## Por qué lo hacen las empresas

- Un formulario de checkout inaccesible pierde ventas y es motivo frecuente de demandas.
- Amy Hupe recomienda llevar la guía de contenido (cómo escribir errores y ayudas) dentro de la documentación de cada componente, con texto realista en los ejemplos.

## Dónde está en este repo

- `src/components/Field/Field.tsx`
- `src/components/Field/Field.test.tsx`: enlaza, añade y quita el error, y explica el uso incorrecto.
- `src/components/Field/Field.stories.tsx`: con descripción, con error y con `Select`.

## Ejercicio

1. Añade a `Field` una prop `required` que ponga `aria-required` en el control y un asterisco visual con `aria-hidden` en la etiqueta. → Prueba: `getByLabelText('Correo')` sigue funcionando (el asterisco no rompe el nombre) y el control tiene `aria-required="true"`.
2. Escribe una guía de 5 líneas en `src/docs/` sobre cómo redactar errores (qué pasó y cómo arreglarlo, sin culpar). → Aparece como página en Storybook.

## Para la entrevista

«Encapsulo el cableado accesible de los formularios en un componente compuesto: la raíz genera ids con useId y el control recibe htmlFor, aria-describedby y aria-invalid automáticamente. Así ningún equipo puede olvidar enlazar el error.»
