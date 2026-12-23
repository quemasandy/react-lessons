# Contador

Un botón muestra cuántas veces se ha pulsado y suma uno en cada pulsación.

## Sub-features

- `counter-mouse`: suma con un clic.
- `counter-keyboard`: suma con Enter y con Espacio.
- `counter-reset`: vuelve a 0 al recargar.

## How to get to it (user POV)

- Haz clic en el botón `Count is <n>`, bajo el título `Get started`.
- Pulsa Tab hasta el botón y luego Enter o Espacio.

## Driving it with verify

Preconditions: estado base, con el contador en 0.

- **Antes.** `$v snapshot --name counter-before`. Aparece `button "Count is 0"`.
- **Clic.** `$v click --role button --name "Count is 0"` y `$v expect --role button --name "Count is 1"`.
- **Recarga.** `$v reload` y `$v expect --role button --name "Count is 0"`.
- **Foco.** `$v press --key Tab`. La salida indica `foco: Count is 0`.
- **Enter.** `$v press --key Enter` y `$v expect --role button --name "Count is 1"`.
- **Espacio.** `$v press --key Space` y `$v expect --role button --name "Count is 2"`.
- **Prueba.** `$v snapshot --name counter-after` y `$v screenshot --name counter-after`. Ambos muestran `Count is 2`.

## Gotchas

- El nombre del botón cambia con cada pulsación: usa el valor actual en el siguiente `click`.
- El contador no se guarda. Volver a 0 al recargar es lo esperado.
- Si el contador deja de llamarse `Count is <n>`, `launch`, `doctor` y `reload` fallarán: actualiza el patrón en `scripts/verify.mjs` y este mapa.
