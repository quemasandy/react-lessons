# Software factory

Cómo se trabaja en este proyecto para que cada cambio llegue probado. Por ahora cubre dos pasos:

1. [Verificar el proyecto](#1-verificar-el-proyecto).
2. [Actualizar la verificación cuando cambia el código](#2-actualizar-la-verificación-cuando-cambia-el-código).

Las piezas que intervienen:

| Pieza                                                                        | Qué contiene                                                      |
| ---------------------------------------------------------------------------- | ----------------------------------------------------------------- |
| [`src/`](../src/)                                                            | La app                                                            |
| [Mapa de funciones](../.claude/skills/verify-platzi-host/features/README.md) | Qué debe hacer la app y cómo probarlo, con un archivo por función |
| [Skill `/verify-platzi-host`](../.claude/skills/verify-platzi-host/SKILL.md) | Cómo abrir y manejar la app; lista completa de comandos           |
| [`verify.mjs`](../.claude/skills/verify-platzi-host/scripts/verify.mjs)      | El programa que controla Chrome                                   |

Las recetas y los valores esperados están solo en el mapa. Este documento explica el proceso y no los repite.

## 1. Verificar el proyecto

Verificar es usar la app como lo haría una persona, con clics y teclas reales, y comparar lo que ocurre con el mapa.

### Cuándo

Después de cambiar `src/`, `index.html`, `public/` o `vite.config.js`, y antes de dar el cambio por terminado.

### Cómo pedirlo

En Claude Code, escribe `/verify-platzi-host` o pide algo concreto, como «verifica que el contador funciona».

### Qué ocurre

1. **Revisar el cambio.** Se mira el diff para saber qué funciones afecta.
2. **Leer el mapa.** Se abre el archivo de cada función afectada. Si el cambio es general o hay dudas, se prueban todas.
3. **Abrir la app aislada.** Se usan un servidor y un Chrome propios, nunca el servidor de desarrollo del puerto 5173. Si hay varias funciones, cada una va en su sesión y se prueban en paralelo.
4. **Seguir la receta.** Se guarda una captura antes y otra después de la acción.
5. **Buscar errores de consola.** Se ejecuta `doctor` al final y también antes de cada `reload`, porque al recargar se borran los errores registrados.
6. **Mirar las capturas.** Que el archivo exista no prueba que la pantalla esté bien.
7. **Cerrar.** Se ejecuta `stop` en cada sesión, también si algo falló.

### Qué debe incluir el resultado

- Cada función probada, por qué vía (ratón o teclado) y si pasó.
- En cada fallo, qué se esperaba y qué ocurrió.
- Lo que no se pudo comprobar. No se da por bueno.
- La ruta de la evidencia: `verify-evidence.local/<fecha>-<sesión>/`. Contiene las capturas y `transcript.txt`, con todos los comandos y sus resultados. Git ignora esa carpeta, así que solo existe en el equipo donde se hizo la prueba.

## 2. Actualizar la verificación cuando cambia el código

El mapa describe lo que la app debe hacer. Si la app cambia a propósito y el mapa no, la verificación falla sin que haya un error.

### Primero, decidir quién tiene razón

Cuando una comprobación falla, la pregunta es: **¿el cambio era intencionado?**

- **Sí:** se actualiza el mapa y se repite la prueba.
- **No:** se corrige el código y se repite la prueba. El mapa no se toca.
- **No se sabe:** se pregunta a quien hizo el cambio.

Nunca se cambia un valor esperado solo para que la prueba pase.

Ejemplo: el mapa dice que el contador suma 1 y, tras un cambio, suma 2. La verificación detecta la diferencia, pero no puede saber cuál de los dos valores es el deseado. Eso lo decide una persona.

### Qué actualizar

| Qué cambió en la app                          | Qué se actualiza                                                                                                                                     |
| --------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| Código interno, sin cambios para el usuario   | Nada; solo se verifica                                                                                                                               |
| Comportamiento del contador                   | [`counter.md`](../.claude/skills/verify-platzi-host/features/counter.md)                                                                             |
| El texto `Count is <n>` del botón             | `counter.md` y el patrón de `verify.mjs`, que aparece en `ready` y en `doctor`. El programa lo usa para saber que la app ha cargado                  |
| Texto o URL de un enlace, o enlaces nuevos    | [`external-links.md`](../.claude/skills/verify-platzi-host/features/external-links.md)                                                               |
| Colores, tamaños o diseño adaptable           | [`theme-and-layout.md`](../.claude/skills/verify-platzi-host/features/theme-and-layout.md). Si cambia el ancho de corte, se prueba justo a cada lado |
| Función nueva                                 | Un archivo nuevo en `features/` y su línea en el [índice](../.claude/skills/verify-platzi-host/features/README.md), que explica el formato           |
| Función eliminada                             | Se borran su archivo y su línea del índice                                                                                                           |
| Una interacción que el programa no sabe hacer | Un comando nuevo en `verify.mjs` y su fila en `SKILL.md`. Por ejemplo, hoy no puede escribir en un formulario                                        |

### Cómo hacerlo

**Cambio pequeño.** Se edita el mapa junto con el código:

1. Cambia el código.
2. Actualiza lo que indique la tabla.
3. Ejecuta `/verify-platzi-host` con el mapa ya actualizado.
4. Incluye el código y el mapa en el mismo commit, para que nunca se contradigan.

**Varios cambios de interfaz.** Usa `/pstack:maintain-verification-skill`, que compara el mapa entero con la app. Consume más tokens, así que no compensa en cada cambio. Hay más detalles en [`notes.md`](../notes.md#mantenimiento-de-la-verificación).

## Lista antes de terminar un cambio

- [ ] Las funciones afectadas están verificadas y las capturas, revisadas.
- [ ] Cada fallo se resolvió en el código o en el mapa, según la intención del cambio.
- [ ] Si cambió lo que ve el usuario, el mapa está actualizado en el mismo commit.
- [ ] Lo que no se pudo comprobar está escrito en el resultado.
