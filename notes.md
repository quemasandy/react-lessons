# Skills de verificación de pstack

| Skill                                      | Para qué sirve                                         | Cuándo usarla                             |
| ------------------------------------------ | ------------------------------------------------------ | ----------------------------------------- |
| `/pstack:create-verification-skill`        | Crear una skill que prueba la app como un usuario      | Una vez por proyecto (aquí ya está hecho) |
| `/pstack:maintain-verification-skill`      | Poner al día esa skill                                 | Cuando la interfaz haya cambiado          |
| `/pstack:create-formal-verification-skill` | Crear una skill que demuestra una propiedad del código | Solo si hay lógica delicada               |

## Verificación en la app

`/pstack:create-verification-skill`

Los agentes usan la app como un usuario y comprueban que los cambios funcionan.

- **Qué hace:** estudia el proyecto y genera una skill propia que abre la app, hace clics, pulsa teclas y guarda capturas como prueba. Incluye un mapa con las funciones de la app y cómo probar cada una.
- **En este proyecto:** ya generó `/verify-platzi-host`, que cubre el contador, los enlaces externos, y el tema y diseño adaptable.
- **En el día a día:** no hace falta volver a crearla. Después de un cambio, escribe `/verify-platzi-host` o pide, por ejemplo, «verifica que el contador funciona».

## Mantenimiento de la verificación

`/pstack:maintain-verification-skill`

Mantiene la skill anterior de acuerdo con la app real.

- **Qué hace:** compara el mapa de funciones con el código, prueba todas las funciones en la app y corrige lo que quedó desactualizado en la skill.
- **Qué no hace:** no toca el código de la app. Si encuentra un error, te avisa.
- **Cuándo usarla:** al añadir, quitar o cambiar pantallas, botones o textos. Por ejemplo, cuando la plantilla de Vite se sustituya por la interfaz propia.
- **Ten en cuenta:** lanza un subagente por cada función del mapa, así que consume más tokens. Conviene usarla tras varios cambios, no en cada uno. Si hay correcciones, las entrega en un pull request.

## Verificación formal

`/pstack:create-formal-verification-skill`

Demuestra que una propiedad clave del código se cumple en todos los casos cubiertos.

- **Qué hace:** elige la parte del código donde un error haría más daño y los tests llegan menos, y genera una skill que la comprueba con una herramienta especializada, como TLA+.
- **Diferencia con un test:** un test revisa los casos que alguien pensó en escribir. La verificación formal revisa todos los casos dentro de unos límites definidos.
- **Cuándo usarla:** con operaciones simultáneas, reintentos, flujos con muchos estados o parsers. Por ejemplo, para garantizar que nunca se cobre dos veces un mismo pedido.
- **En este proyecto:** todavía no aporta nada, porque la app solo tiene un contador y enlaces.

## Orden recomendado

1. Haz un cambio en la app.
2. Compruébalo con `/verify-platzi-host`.
3. Si cambió lo que ve el usuario, actualiza el mapa con `/pstack:maintain-verification-skill`.
4. Si algún día añades lógica delicada, valora `/pstack:create-formal-verification-skill`.
