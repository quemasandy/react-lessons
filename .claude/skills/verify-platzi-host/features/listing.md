# Listado de alojamientos

Al abrir la página se cargan los alojamientos y se muestra una tarjeta por cada uno, con título, ciudad, precio por noche y estado (`Disponible` o `Reservado`).

## Sub-features

- `listing-cards`: seis tarjetas con sus datos.
- `listing-loading`: `Cargando alojamientos...` mientras llegan los datos.
- `listing-error`: mensaje de error si la carga falla.

## How to get to it (user POV)

- Abre la página o recárgala. No hay otras rutas.

## Driving it with verify

Preconditions: estado base.

- **Tarjetas.** `$v expect-cards --titles "Apartamento moderno, Casa de campo, Cabaña en la montaña, Suite con vista al malecón, Casa frente al mar, Hostal junto al mercado artesanal"`.
- **Datos, disponible.** `$v expect-text --in "Apartamento moderno" --value "Quito"`, `$v expect-text --in "Apartamento moderno" --value '$75 por noche'` y `$v expect-text --in "Apartamento moderno" --value "Disponible"`.
- **Datos, reservado.** `$v expect-text --in "Casa de campo" --value "Cuenca"`, `$v expect-text --in "Casa de campo" --value '$120 por noche'` y `$v expect-text --in "Casa de campo" --value "Reservado"`.
- **Tercera tarjeta.** `$v expect-text --in "Cabaña en la montaña" --value "Baños"`, `$v expect-text --in "Cabaña en la montaña" --value '$90 por noche'` y `$v expect-text --in "Cabaña en la montaña" --value "Disponible"`.
- **Prueba.** `$v snapshot --name listing` y `$v screenshot --name listing`.
- **Cargando.** `$v reload --data pending`, `$v expect-text --value "Cargando alojamientos..."`, `$v expect-cards --titles ""` y `$v screenshot --name listing-loading`.
- **Error.** `$v reload --data error`, `$v expect-text --value "Error: Error al cargar alojamientos"`, `$v expect-cards --titles ""` y `$v screenshot --name listing-error`.
- **Recuperación.** `$v reload`, `$v expect-cards --titles "Apartamento moderno, Casa de campo, Cabaña en la montaña, Suite con vista al malecón, Casa frente al mar, Hostal junto al mercado artesanal"` y `$v doctor`.

## Gotchas

- Los datos salen de `public/properties.json`. `src/data/properties.ts` no se usa y dice otra cosa (cuatro alojamientos, Cuenca disponible): no lo tomes como referencia.
- Si cambia `public/properties.json`, actualiza los títulos y datos esperados de todo el mapa.
- Escribe los precios entre comillas simples: con dobles, el shell sustituye `$75`.
- Con `--data error` o `--data pending`, `doctor` falla. Es lo esperado; el siguiente `reload` vuelve a los datos reales.
