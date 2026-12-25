# 08 · Primitivas headless: Radix, Base UI, React Aria… o hacerlo tú

## Concepto

Un *dropdown* accesible requiere roles ARIA, foco con flechas, búsqueda por letra, cierre con Escape, colocación que evita los bordes, portal, bloqueo de scroll, lectores de pantalla en varios sistemas… Las **primitivas headless** resuelven todo eso **sin estilos**, y el sistema pone la marca.

| Primitiva | Fuerte en | Elegirla cuando |
|---|---|---|
| **Radix Primitives** | Madura, API de piezas, `asChild` | Ya está en tu stack o quieres lo más documentado. La usa este repo. |
| **Base UI** (MUI + exmantenedores de Radix y Floating UI) | API parecida a Radix con `render`; 1.0 en febrero de 2026 | Proyecto nuevo; es la base por defecto de shadcn/ui desde julio de 2026. |
| **React Aria** (Adobe) | La accesibilidad e internacionalización más profundas: lectores reales, 30+ idiomas, 13 calendarios, RTL | Fechas, tablas complejas, requisitos fuertes de accesibilidad o i18n. |
| **Ark UI / Zag.js** | Máquinas de estado; React, Vue y Solid | Varios frameworks o preferencia por *recipes* (Chakra v3). |

**Hazlo tú** solo si el widget es simple y el HTML nativo ya resuelve la accesibilidad: `ToggleButton` es un `<button aria-pressed>`, `Table` es un `<table>` semántico. **Usa la plataforma** cuando alcance: `<dialog>`, `<details>` y el `<select>` personalizable de los navegadores nuevos reducen dependencias (consejo de Chance Strickland, de Radix).

### Copiar el código o instalar un paquete

- **shadcn/ui** copia los componentes a tu repo: son tuyos, los cambias sin pedir permiso y se distribuyen con un *registry* y su CLI (o su servidor MCP para agentes).
- **Paquete versionado** (este repo, Primer, Polaris): los productos actualizan con `npm update` y reciben arreglos de accesibilidad sin copiar nada.

No son excluyentes: muchas empresas parten de shadcn/ui para construir **su** paquete interno, que es lo que hace este repo.

## Por qué lo hacen las empresas

- Reescribir un `Select` accesible cuesta semanas y se rompe en el lector que no probaste.
- Para equipos pequeños, partir de primitivas existentes rinde más que construir desde cero (The Pragmatic Engineer, Romina Kavcic).

## Dónde está en este repo

- `Checkbox`, `Select`, `Dialog`, `Tabs`, `Toast`: Radix con estilos propios.
- `ToggleButton`, `Table`, `Input`, `Field`: HTML nativo + ARIA mínimo.

## Ejercicio

1. Lee `src/components/Dialog/Dialog.tsx` y escribe en una lista todo lo que hace Radix por ti (pista: foco atrapado, Escape, devolución del foco, scroll, `aria-modal`, `aria-labelledby`). → La historia `Dialog → Confirmación` prueba tres de esas cosas.
2. Reto: crea `src/components/Dialog/DialogBaseUI.tsx` con `@base-ui/react` y la misma API pública (`Dialog`, `DialogTrigger`, `DialogContent`…). Cambia la importación en la historia. → Si la historia y su prueba siguen pasando, cambiaste la primitiva sin romper a quien consume: esa es la ventaja de que la API sea tuya.

## Para la entrevista

«No reimplemento comportamiento accesible complejo: uso primitivas headless como Radix, Base UI o React Aria y pongo los estilos con tokens. Para widgets simples uso HTML nativo. La API pública es del sistema, así puedo cambiar de primitiva sin romper a los equipos.»
