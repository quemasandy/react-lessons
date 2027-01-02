# Filtro de disponibilidad

Un botón oculta los alojamientos reservados y, al volver a pulsarlo, los muestra de nuevo. Se combina con la búsqueda por ciudad.

## Sub-features

- `available-toggle`: alterna entre solo disponibles y todos, y cambia el texto del botón.
- `available-search`: aplica los dos filtros a la vez.

## How to get to it (user POV)

- Haz clic en `Mostrar disponibles`, debajo del campo de búsqueda.
- Pulsa Tab cuatro veces desde el inicio de la página y luego Enter o Espacio.

## Driving it with verify

Preconditions: estado base.

- **Antes.** `$v snapshot --name available-before`. Aparecen las seis tarjetas.
- **Activar.** `$v click --role button --name "Mostrar disponibles"`, `$v expect --role button --name "Mostrar todos"` y `$v expect-cards --titles "Apartamento moderno, Cabaña en la montaña, Suite con vista al malecón, Hostal junto al mercado artesanal"`.
- **Prueba.** `$v snapshot --name available-after` y `$v screenshot --name available-after`.
- **Con búsqueda.** `$v fill --role textbox --name "Buscar por ciudad..." --value "Cuenca"`, `$v click --role button --name "Buscar"`, `$v expect-cards --titles ""` y `$v expect-text --value "No encontramos alojamientos con esos criterios."`: la casa de Cuenca está reservada.
- **Desactivar.** `$v click --role button --name "Mostrar todos"` y `$v expect-cards --titles "Casa de campo"`: la búsqueda sigue activa.
- **Teclado.** `$v reset`, `$v press --key Tab`, `$v press --key Tab`, `$v press --key Tab` y `$v press --key Tab`. La salida indica `foco: Mostrar disponibles`.
- **Enter.** `$v press --key Enter` y `$v expect-cards --titles "Apartamento moderno, Cabaña en la montaña, Suite con vista al malecón, Hostal junto al mercado artesanal"`.
- **Espacio.** `$v press --key Space` y `$v expect-cards --titles "Apartamento moderno, Casa de campo, Cabaña en la montaña, Suite con vista al malecón, Casa frente al mar, Hostal junto al mercado artesanal"`.

## Gotchas

- El texto del botón dice lo que hará, no el estado actual: `Mostrar todos` significa que el filtro está activo.
- El filtro se aplica al pulsarlo, sin `Buscar`. La búsqueda sí necesita enviarse.
- El filtro no se guarda al recargar.
