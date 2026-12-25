# 02 · Tokens en tres capas

## Concepto

Un token es **una decisión de diseño con nombre**. Aquí hay tres capas y cada una solo puede apuntar a la anterior:

| Capa | Pregunta que responde | Ejemplo | Visibilidad |
|---|---|---|---|
| **Primitivo** | ¿Qué valores existen? | `color.blue.600 = #4f46e5` | Privado del sistema |
| **Semántico** | ¿Para qué se usa? | `color.accent.bg → {color.blue.600}` | Público |
| **Componente** | ¿Qué decide este componente? | `button.primary.bg → {color.accent.bg}` | Público, acotado |

La regla de oro: **los componentes nunca usan primitivos**. Si un botón usa `blue-600`, tus tokens son solo hexadecimales con otro nombre y el modo oscuro te obliga a tocar cada componente.

El formato es **DTCG** (W3C Design Tokens Community Group), cuya primera versión estable es la 2025.10. Cada token tiene `$value`, `$type` y opcionalmente `$description`; las referencias se escriben `{color.blue.600}`.

> Nota de fidelidad: en DTCG 2025.10 estricto los colores y las dimensiones son objetos (`{ colorSpace, components }`, `{ value, unit }`). Aquí usamos texto (`'#4f46e5'`, `'1rem'`) porque Style Dictionary lo acepta y se lee mejor al aprender. Pasar a objetos es un ejercicio de la lección.

## Por qué lo hacen las empresas

- **GitHub Primer** nombra sus semánticos como `bgColor-danger-emphasis` y prohíbe usar `bgColor-black/white` directamente.
- **Thoughtworks** (Andreas Kutschmann, martinfowler.com) llama a las capas *option / decision / component* y recomienda mantener privados los *option tokens* con filtros de Style Dictionary, que es exactamente lo que hace este repo.
- **Nathan Curtis** propone que un token nazca local a un componente y se promueva a compartido cuando unos tres componentes lo necesitan.
- **Francesco Improta** (Design Tokens Pills) recuerda que a menudo bastan dos capas; la de componente se añade cuando hay una razón concreta, no por simetría.

## Dónde está en este repo

- `tokens/primitive/color.json5` y `tokens/primitive/scale.json5`: la paleta y las escalas.
- `tokens/semantic/base.json5`: semánticos que no cambian con el tema (radios, tipografía, movimiento).
- `tokens/semantic/light.json5` y `dark.json5`: los mismos nombres con distintos primitivos.
- `tokens/component/components.json5`: botón, campo y diálogo.
- `scripts/build-tokens.mjs`: el pipeline. Fíjate en `referenciaPublica`: escribe `var(--ds-…)` solo cuando la referencia es pública; si apunta a un primitivo, escribe el valor final. Así **ningún primitivo llega al CSS**.
- `src/tokens.test.ts`: falla si algún primitivo aparece en el CSS o si los dos temas no tienen los mismos nombres.

```bash
# Genera src/styles/generated/ a partir de tokens/ (también corre solo antes de dev, test y build).
npm run tokens
```

## Ejercicio

1. Añade el semántico `color.info.fg` en `light.json5` (→ `blue.700`) y en `dark.json5` (→ `blue.300`). → `npm run tokens` crea `--ds-color-info-fg` en ambos temas.
2. Añádelo solo en `light.json5`. → `npm test` falla en «los dos temas tienen los mismos nombres semánticos». Ese es el guardarraíl.
3. Reto: convierte `color.blue.600` al formato de objeto de DTCG 2025.10 y averigua si Style Dictionary 5 lo resuelve sin una transformación propia.

## Para la entrevista

«Uso tres capas: primitivos privados, semánticos por intención y tokens de componente cuando hacen falta. Los componentes solo ven semánticos, así el modo oscuro o un rebranding es cambiar referencias, no componentes. La fuente de verdad vive en Git en formato DTCG y se compila con Style Dictionary.»
