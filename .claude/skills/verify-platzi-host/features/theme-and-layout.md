# Tema y diseño adaptable

La página sigue el tema claro u oscuro del sistema y reorganiza las secciones en pantallas de 1024 px o menos.

## Sub-features

- `theme-dark`: colores oscuros según el sistema.
- `layout-wide`: las dos secciones inferiores, en fila.
- `layout-narrow`: esas secciones, en columna y sin desbordamiento.

## How to get to it (user POV)

- Cambia el tema del sistema operativo. La app no tiene selector propio.
- Estrecha la ventana o abre la página en un móvil.

## Driving it with verify

Preconditions: estado base.

- **Claro.** `$v style --selector :root --prop background-color` imprime `rgb(255, 255, 255)`.
- **Ancho.** `$v style --selector "#next-steps" --prop flex-direction` imprime `row`; `$v style --selector h1 --prop font-size` imprime `56px`. Guarda `$v screenshot --name layout-wide`.
- **Oscuro.** `$v scheme --value dark`. El fondo pasa a `rgb(22, 23, 29)` y `$v style --selector h1 --prop color` imprime `rgb(243, 244, 246)`. Guarda `$v screenshot --name theme-dark`.
- **Estrecho.** `$v scheme --value light` y `$v viewport --width 390 --height 844`. `flex-direction` pasa a `column` y el `font-size` de `h1` a `36px`.
- **Sin desbordamiento.** `$v overflow` sale con 0 en ambos tamaños.
- **Prueba.** `$v screenshot --name layout-narrow`. Abre las tres capturas y revisa contraste, iconos y textos cortados.

## Gotchas

- `style` imprime el valor pero no lo compara: compáralo tú.
- El corte está en 1024 px inclusive; prueba 1024 y 1025 si cambias las media queries.
- El tema y el tamaño se mantienen tras `reload`. Restáuralos antes de otra receta.
- Si cambias los colores o tamaños a propósito, actualiza aquí los valores esperados.
