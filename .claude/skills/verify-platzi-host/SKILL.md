---
name: verify-platzi-host
description: Arranca y maneja la app web platzi-host (React + Vite) en un Chrome headless aislado para demostrar que un cambio funciona como lo vería un usuario. Úsala tras modificar src/, index.html, public/ o vite.config.js, o cuando pidan verificar, probar o capturar la app.
---

# Verificar platzi-host

La superficie es una página web React servida por Vite, sin backend, login ni variables de entorno. Muestra alojamientos de `public/properties.json` y guarda los favoritos en `localStorage`. Lee [features/README.md](features/README.md) y el archivo de la función que cambió antes de manejar la app.

Ejecuta todo desde la raíz del repositorio. Cada llamada a Bash es un shell nuevo, así que define `v` en cada una:

```bash
v=.claude/skills/verify-platzi-host/scripts/verify
```

## Launch

Requisitos: `node_modules` instalado (`npm install`), Google Chrome y Node >= 22.12. El script busca Node en el PATH y en nvm; `VERIFY_NODE` y `CHROME_PATH` permiten indicar otras rutas.

1. Ejecuta esto como tarea en segundo plano (`run_in_background`), porque se queda abierto:

   ```bash
   .claude/skills/verify-platzi-host/scripts/verify launch
   ```

2. Espera a que se pueda usar. `wait` termina cuando los alojamientos han cargado, o falla a los 30 s:

   ```bash
   $v wait
   ```

Usa el mismo `vite.config.js` que `npm run dev`, pero con puerto libre, caché y perfil de Chrome propios. Empieza siempre en 1280x900, con tema claro y sin favoritos.

**Aislamiento.** Puedes abrir varias instancias añadiendo `--session <nombre>` a *todos* los comandos, incluido `launch`. Así se verifican funciones en paralelo. Nunca manejes el servidor del puerto 5173: es el del usuario.

## Doctor

```bash
$v doctor
```

Solo lee. Sale con 0 si el servidor es el de esta sesión (lo comprueba con un token, porque el del usuario tiene el mismo título), la página está en la app, los alojamientos cargaron sin error y no hubo errores de consola desde la última recarga. Ejecútalo primero si algo parece raro, y también al final para detectar errores de consola.

## Drive

| Comando | Qué hace |
|---|---|
| `$v snapshot [--name x]` | Lista roles, nombres accesibles y texto visible; con `--name` los guarda |
| `$v click --role button --name "Favorito: Casa de campo"` | Clic real de ratón; exige una única coincidencia exacta. `--in` limita la búsqueda a una tarjeta |
| `$v fill --role textbox --name "Buscar por ciudad..." --value "Quito"` | Hace clic en el campo y sustituye su texto; con `""` lo borra. No envía la búsqueda: hazlo con `click` en `Buscar` o con `press --key Enter` |
| `$v press --key Tab` | Tecla real: `Tab`, `Enter` o `Space` |
| `$v expect --role button --name "Mostrar todos"` | Espera hasta 5 s a que exista el elemento; `--in` es opcional |
| `$v expect-text --value "❤️" --in "Casa de campo"` | Espera hasta 5 s una línea de texto visible idéntica; `--in` es opcional |
| `$v expect-cards --titles "Apartamento moderno, Casa de campo"` | Espera hasta 5 s a que las tarjetas sean exactamente esas, en ese orden; con `""`, ninguna |
| `$v expect-popup --url <url>` | Comprueba la URL que abrió el último clic y cierra la pestaña. Hoy la app no tiene enlaces |
| `$v style --selector h1 --prop font-size` | Imprime un estilo calculado |
| `$v overflow` | Falla si hay desbordamiento horizontal |
| `$v viewport --width 390 --height 844` | Cambia el tamaño |
| `$v scheme --value dark` | Emula el tema `light` o `dark` |
| `$v reload [--data error\|pending]` | Recarga y espera a que termine la carga. `--data` simula, solo en esa carga, un fallo 500 o una respuesta que no llega |
| `$v reset` | Vuelve al estado base: borra `localStorage`, tamaño y tema iniciales, y recarga. Solo para preparar, nunca como prueba |
| `$v screenshot --name x` | Guarda una captura PNG de la página completa |

Todos salen con 1 si fallan. Busca por rol y nombre; usa selectores CSS solo para leer estilos.

El harness reconoce la app por el título `Platzi Host`, el texto `Cargando alojamientos...`, el prefijo `Error:` y las tarjetas (`article` con un `h2`). Si alguno cambia, actualiza `scripts/verify.mjs`: con un texto de carga antiguo, `wait`, `reload` y `doctor` no detectan que la página sigue cargando.

## Evidence

Se guarda en `verify-evidence.local/<fecha>-<sesión>/`, ya ignorado por git (`*.local`). `launch` imprime la ruta. `transcript.txt` registra cada comando con su salida y su código.

- Maneja la app con clics y teclas reales, nunca cambiando el estado de React.
- Captura el antes y el después de la acción, no solo la pantalla final.
- Abre las capturas y míralas: que exista el archivo no prueba nada.
- Informa de lo que no pudiste comprobar; no lo des por verificado.
- No guardes `.html` como evidencia en el repositorio: Vite recargaría la página del usuario.

## Cleanup

```bash
$v stop
```

Ejecútalo siempre, también tras un fallo, una vez por sesión. Cierra Chrome y Vite y borra el perfil y la caché temporales. **La evidencia se conserva.** Si `stop` falla, detén la tarea en segundo plano que creaste con `launch`; nunca cierres procesos por nombre.

## Helpers

- `scripts/verify`: punto de entrada; elige un Node compatible.
- `scripts/verify.mjs`: el harness, sin dependencias npm. Se comunica con Chrome por CDP. No lo ejecutes directamente.
