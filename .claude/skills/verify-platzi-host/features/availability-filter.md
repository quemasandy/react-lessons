# Filtro de disponibilidad

Un botón oculta los alojamientos reservados y, al volver a pulsarlo, los muestra de nuevo. Se combina con la búsqueda por ciudad.

## Sub-features

- `available-toggle`: alterna entre solo disponibles y todos, y cambia el texto del botón.
- `available-search`: aplica los dos filtros a la vez.

## How to get to it (user POV)

- Haz clic en `Mostrar disponibles`, junto al campo de búsqueda.
- Pulsa Tab dos veces desde el inicio de la página y luego Enter o Espacio.

## Driving it with verify

Preconditions: estado base.

- **Antes.** `$v snapshot --name available-before`. Aparecen las tres tarjetas.
- **Activar.** `$v click --role button --name "Mostrar disponibles"`, `$v expect --role button --name "Mostrar todos"` y `$v expect-cards --titles "Apartamento moderno, Cabaña en la montaña"`.
- **Prueba.** `$v snapshot --name available-after` y `$v screenshot --name available-after`.
- **Con búsqueda.** `$v fill --role textbox --name "Buscar por ciudad..." --value "Cuenca"` y `$v expect-cards --titles ""`: Cuenca está reservada.
- **Desactivar.** `$v click --role button --name "Mostrar todos"` y `$v expect-cards --titles "Casa de campo"`: la búsqueda sigue activa.
- **Teclado.** `$v reset`, `$v press --key Tab` y `$v press --key Tab`. La salida indica `foco: Mostrar disponibles`.
- **Enter.** `$v press --key Enter` y `$v expect-cards --titles "Apartamento moderno, Cabaña en la montaña"`.
- **Espacio.** `$v press --key Space` y `$v expect-cards --titles "Apartamento moderno, Casa de campo, Cabaña en la montaña"`.

## Gotchas

- El texto del botón dice lo que hará, no el estado actual: `Mostrar todos` significa que el filtro está activo.
- El filtro no se guarda al recargar.
