# Enlaces externos

Seis enlaces llevan a la documentación y a la comunidad. Cada uno se abre en una pestaña nueva y la app sigue abierta.

## Sub-features

- `links-docs`: Explore Vite y Learn more.
- `links-community`: GitHub, Discord, X.com y Bluesky.

## How to get to it (user POV)

- Haz clic en un enlace de `Documentation` o de `Connect with us`.
- Llega con Tab y pulsa Enter. El orden es el botón del contador y después los enlaces, según aparecen.

## Driving it with verify

Preconditions: estado base.

- **Explore Vite.** `$v click --role link --name "Explore Vite"` y `$v expect-popup --url https://vite.dev/`.
- **Learn more.** `$v click --role link --name "Learn more"` y `$v expect-popup --url https://react.dev/`.
- **GitHub.** `$v click --role link --name "GitHub"` y `$v expect-popup --url https://github.com/vitejs/vite`.
- **Discord.** `$v click --role link --name "Discord"` y `$v expect-popup --url https://chat.vite.dev/`.
- **X.com.** `$v click --role link --name "X.com"` y `$v expect-popup --url https://x.com/vite_js`.
- **Bluesky.** `$v click --role link --name "Bluesky"` y `$v expect-popup --url https://bsky.app/profile/vite.dev`.
- **Teclado.** `$v reload`, dos veces `$v press --key Tab` (foco en `Explore Vite`), `$v press --key Enter` y `$v expect-popup --url https://vite.dev/`.
- **Prueba.** `$v doctor` confirma que la app sigue abierta, y `$v screenshot --name links` muestra los seis enlaces. Las URL quedan en `transcript.txt`.

## Gotchas

- Los clics abren sitios reales y usan la red. Se comprueba la URL que pide el enlace, no que el sitio cargue.
- `chat.vite.dev` redirige a una invitación de Discord. Es normal.
- Ejecuta `expect-popup` después de cada clic: también cierra la pestaña. Con dos clics pendientes, falla.
