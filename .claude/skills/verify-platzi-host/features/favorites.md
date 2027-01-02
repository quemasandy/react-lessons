# Favoritos

Cada tarjeta tiene un corazón que la marca (`❤️`) o desmarca (`🤍`) como favorita. El total aparece en la página y en el título de la pestaña, y se conserva al recargar.

## Sub-features

- `favorite-toggle`: marca y desmarca una tarjeta sin afectar a las demás.
- `favorite-count`: actualiza `Favoritos: <n>` y el título `Platzi Host | <n> favoritos`.
- `favorite-persist`: conserva los favoritos tras recargar.

## How to get to it (user POV)

- Haz clic en el corazón de una tarjeta.
- Pulsa Tab hasta el corazón (el quinto Tab llega al de la primera tarjeta) y luego Enter o Espacio.

## Driving it with verify

Preconditions: estado base, sin favoritos.

- **Antes.** `$v snapshot --name favorites-before` y `$v expect-text --value "Favoritos: 0"`.
- **Marcar.** `$v click --role button --name "Favorito: Casa de campo"`, `$v expect-text --value "❤️" --in "Casa de campo"` y `$v expect-text --value "🤍" --in "Apartamento moderno"`.
- **Total.** `$v expect-text --value "Favoritos: 1"` y `$v expect --role RootWebArea --name "Platzi Host | 1 favoritos"`.
- **Prueba.** `$v snapshot --name favorites-after` y `$v screenshot --name favorites-after`.
- **Recarga.** `$v reload`, `$v expect-text --value "❤️" --in "Casa de campo"`, `$v expect-text --value "Favoritos: 1"` y `$v screenshot --name favorites-reloaded`.
- **Oculta por un filtro.** `$v click --role button --name "Mostrar disponibles"`, `$v expect-cards --titles "Apartamento moderno, Cabaña en la montaña, Suite con vista al malecón, Hostal junto al mercado artesanal"` y `$v expect-text --value "Favoritos: 1"`: sigue contando. Vuelve con `$v click --role button --name "Mostrar todos"`.
- **Desmarcar.** `$v click --role button --name "Favorito: Casa de campo"`, `$v expect-text --value "🤍" --in "Casa de campo"`, `$v expect-text --value "Favoritos: 0"`, `$v reload` y `$v expect-text --value "Favoritos: 0"`.
- **Teclado.** `$v reset`, `$v press --key Tab`, `$v press --key Tab`, `$v press --key Tab`, `$v press --key Tab` y `$v press --key Tab`. La salida indica `foco: 🤍 en "Apartamento moderno"`.
- **Enter.** `$v press --key Enter` y `$v expect-text --value "❤️" --in "Apartamento moderno"`.
- **Espacio.** `$v press --key Space` y `$v expect-text --value "🤍" --in "Apartamento moderno"`.

## Gotchas

- El botón se llama `Favorito: <título>`, esté marcado o no. El estado se ve en el corazón: compruébalo con `expect-text` y `--in`.
- El botón también anuncia su estado con `aria-pressed`, pero `verify` no lo comprueba.
- Los favoritos se guardan en el navegador (`localStorage`), así que `reload` no los borra. Usa `$v reset`, pero nunca como prueba de que desmarcar funciona.
- El título dice `1 favoritos`, en plural. Es el texto actual.
