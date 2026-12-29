# Búsqueda por ciudad

Un campo de texto filtra las tarjetas por ciudad mientras se escribe, sin distinguir mayúsculas ni contar los espacios de los extremos.

## Sub-features

- `search-match`: muestra las ciudades que contienen el texto.
- `search-empty`: no muestra tarjetas si nada coincide.
- `search-clear`: al borrar el texto vuelven todas.

## How to get to it (user POV)

- Haz clic en el campo `Buscar por ciudad...`, bajo el título, y escribe.
- Pulsa Tab una vez desde el inicio de la página: el campo recibe el foco.

## Driving it with verify

Preconditions: estado base.

- **Antes.** `$v snapshot --name search-before`. Aparecen las tres tarjetas.
- **Coincidencia.** `$v fill --role textbox --name "Buscar por ciudad..." --value "  qUi "` y `$v expect-cards --titles "Apartamento moderno"`.
- **Prueba.** `$v snapshot --name search-after` y `$v screenshot --name search-after`.
- **Varias.** `$v fill --role textbox --name "Buscar por ciudad..." --value "o"` y `$v expect-cards --titles "Apartamento moderno, Cabaña en la montaña"`.
- **Solo ciudad.** `$v fill --role textbox --name "Buscar por ciudad..." --value "Casa"` y `$v expect-cards --titles ""`: el título no cuenta.
- **Sin resultados.** `$v fill --role textbox --name "Buscar por ciudad..." --value "Lima"`, `$v expect-cards --titles ""` y `$v screenshot --name search-empty`.
- **Borrar.** `$v fill --role textbox --name "Buscar por ciudad..." --value ""` y `$v expect-cards --titles "Apartamento moderno, Casa de campo, Cabaña en la montaña"`.
- **Teclado.** `$v reset` y `$v press --key Tab`. La salida indica `foco: Buscar por ciudad...`.

## Gotchas

- Sin resultados, la página queda sin tarjetas y sin ningún mensaje. Es el comportamiento actual.
- Las tildes cuentan: `banos` no encuentra `Baños`.
- La búsqueda no se guarda al recargar.
- `fill` hace clic en el campo e inserta el texto de una vez. No prueba la escritura tecla a tecla.
