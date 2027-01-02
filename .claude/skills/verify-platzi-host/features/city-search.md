# Búsqueda por ciudad

Un formulario filtra las tarjetas por ciudad al confirmar la búsqueda, sin distinguir mayúsculas ni contar los espacios de los extremos. Escribir no filtra por sí solo.

## Sub-features

- `search-submit`: aplica el texto al pulsar `Buscar` o Enter, no mientras se escribe.
- `search-match`: muestra las ciudades que contienen el texto.
- `search-empty`: muestra un mensaje si nada coincide.
- `search-clear`: el botón `×` vacía el campo y vuelven todas, sin pulsar `Buscar`.

## How to get to it (user POV)

- Haz clic en el campo `Buscar por ciudad...`, bajo la portada, escribe y pulsa `Buscar` o Enter.
- Pulsa Tab una vez desde el inicio de la página: el campo recibe el foco. Los dos siguientes llegan a `×` y a `Buscar`.

## Driving it with verify

Preconditions: estado base.

- **Antes.** `$v snapshot --name search-before`. Aparecen las seis tarjetas.
- **Escribir no filtra.** `$v fill --role textbox --name "Buscar por ciudad..." --value "  qUit "` y `$v expect-cards --titles "Apartamento moderno, Casa de campo, Cabaña en la montaña, Suite con vista al malecón, Casa frente al mar, Hostal junto al mercado artesanal"`.
- **Buscar.** `$v click --role button --name "Buscar"` y `$v expect-cards --titles "Apartamento moderno"`.
- **Prueba.** `$v snapshot --name search-after` y `$v screenshot --name search-after`.
- **Varias, con Enter.** `$v fill --role textbox --name "Buscar por ciudad..." --value "o"`, `$v press --key Enter` y `$v expect-cards --titles "Apartamento moderno, Cabaña en la montaña, Hostal junto al mercado artesanal"`.
- **Solo ciudad.** `$v fill --role textbox --name "Buscar por ciudad..." --value "Casa"`, `$v click --role button --name "Buscar"` y `$v expect-cards --titles ""`: el título no cuenta.
- **Limpiar.** `$v click --role button --name "Limpiar búsqueda"` y `$v expect-cards --titles "Apartamento moderno, Casa de campo, Cabaña en la montaña, Suite con vista al malecón, Casa frente al mar, Hostal junto al mercado artesanal"`.
- **Sin resultados.** `$v fill --role textbox --name "Buscar por ciudad..." --value "Lima"`, `$v click --role button --name "Buscar"`, `$v expect-cards --titles ""`, `$v expect-text --value "No encontramos alojamientos con esos criterios."` y `$v screenshot --name search-empty`.
- **Borrar a mano.** `$v fill --role textbox --name "Buscar por ciudad..." --value ""`, `$v expect-cards --titles ""`, `$v click --role button --name "Buscar"` y `$v expect-cards --titles "Apartamento moderno, Casa de campo, Cabaña en la montaña, Suite con vista al malecón, Casa frente al mar, Hostal junto al mercado artesanal"`: vaciar el campo tampoco filtra hasta confirmar.
- **Teclado.** `$v reset` y `$v press --key Tab`. La salida indica `foco: Buscar por ciudad...`.

## Gotchas

- Que las tarjetas no cambien al escribir es correcto: falta confirmar la búsqueda.
- Sin resultados aparece `No encontramos alojamientos con esos criterios.`. El mismo mensaje sale si es el filtro de disponibilidad el que no deja ninguna.
- El botón `×` se llama `Limpiar búsqueda` para `click` y `expect`.
- Entre dos búsquedas sin resultados, limpia: si no, la segunda pasaría aunque no se hubiera enviado.
- Las tildes cuentan: `banos` no encuentra `Baños`.
- La búsqueda no se guarda al recargar.
- `fill` hace clic en el campo e inserta el texto de una vez. No prueba la escritura tecla a tecla.
