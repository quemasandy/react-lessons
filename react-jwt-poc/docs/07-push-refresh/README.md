# Rama 07-push-refresh · El servidor avisa "refresca ahora" (Server-Sent Events)

> **Objetivo de la rama:** que un cambio en el servidor llegue al cliente **en el momento**, no en su próxima
> request ni cuando expire su token. El servidor mantiene un canal abierto con cada pestaña y le dice "refresca ahora".

---

## 1. El problema que resuelve

Todas las ramas anteriores son **reactivas**: el cliente se entera de un cambio cuando hace una request y recibe un
`401`, o cuando su token expira.

| Cambio en el servidor | Cuándo lo notaba el cliente hasta 06 |
|---|---|
| El admin le cambia el rol (01) | Al próximo refresh: hasta 1 minuto con el rol viejo en la UI y en el token |
| El admin invalida sus sesiones (03) | En su próxima request. Si la pestaña está quieta, puede mostrar datos durante horas |
| Corte global (04) | En la próxima request de cada cliente |
| Revocan su sesión (02) | Cuando el access token expira y el refresh falla |

En la UI eso se ve así: un usuario degradado sigue viendo botones de admin, uno expulsado sigue viendo la pantalla
como si nada. El servidor ya **sabe** que algo cambió; le falta una forma de decirlo.

**Server-Sent Events (SSE)** es la forma más simple: una respuesta HTTP `text/event-stream` que no termina, por la que
el servidor escribe eventos cuando quiere. El navegador la consume con `EventSource`, que reconecta solo.

La idea clave de esta rama: el servidor **no manda datos**, manda una orden: **"refresca"**. El cliente refresca con
el mecanismo que ya existe, y el resultado del refresh decide qué pasa:

- Claims nuevos (rol cambiado, corte suave, `jti` revocado) → sigue dentro, con los datos al día.
- `401` (sesiones invalidadas, sesión revocada, corte duro) → al login.

## 2. Cómo funciona (recorrido por el código)

### Backend (NestJS)

| Archivo | Capa Nest | Qué aporta al concepto |
|---|---|---|
| `apps/api/src/events/server-events.service.ts` | service | **El corazón de la rama.** Registro en memoria de las conexiones por usuario; `notifyUser()`, `broadcast()`, heartbeat y cierre al vencer el token. |
| `apps/api/src/events/events.controller.ts` | controller | `GET /api/events` con `@Sse()`: Nest convierte un `Observable` en un stream `text/event-stream`. Protegido con `AccessTokenGuard`. |
| `apps/api/src/events/server-events.module.ts` | module `@Global` | Expone el servicio a toda la app. |
| `apps/api/src/events/events.module.ts` | module | Registra el controller e importa `AuthModule` (para el guard). |
| `admin.service.ts`, `auth.service.ts`, `access-token-denylist.service.ts`, `global-cutoff.service.ts` | services | Cada acción que cambia algo de un usuario (o de todos) termina con un `notifyUser()` o un `broadcast()`. |

Quién avisa a quién:

| Acción | Motivo (`reason`) | A quién | Resultado del refresh |
|---|---|---|---|
| Cambiar rol | `ROLE_CHANGED` | Pestañas del usuario | ✅ claims con el rol nuevo |
| Invalidar sesiones / salir de todos lados | `TOKEN_VERSION` | Pestañas del usuario | ❌ `REFRESH_REVOKED` → login |
| Revocar una sesión | `SESSION_REVOKED` | **Todas** las pestañas del usuario | ✅ las demás · ❌ la de esa sesión |
| Revocar un `jti` con el token (`/auth/revoke`) | `ACCESS_TOKEN_REVOKED` | Pestañas del usuario | ✅ quien lo tenía obtiene otro `jti` |
| Corte global | `GLOBAL_CUTOFF` | **Todos**, con jitter | ✅ si fue suave · ❌ si fue duro |
| Botón del laboratorio | `ADMIN_BROADCAST` | Todos, con jitter | ✅ |

Cinco detalles que vale la pena mirar:

1. **El evento no lleva datos.** Podría decir "tu rol ahora es ADMIN", pero entonces el canal sería una segunda
   fuente de verdad, paralela al token, y transportaría información sensible. "Refresca" es idempotente, no filtra
   nada y reutiliza toda la lógica de las ramas anteriores (rotación, versión, corte, denylist).
2. **El servidor no sabe qué pestaña tiene qué sesión.** El refresh token es opaco y vive en una cookie. Al revocar
   una sesión, el aviso va a **todas** las pestañas del usuario: las que no tienen esa sesión refrescan sin problema,
   y la que sí la tiene recibe `401`. Es un poco de trabajo de más a cambio de no mantener un mapa conexión → sesión.
3. **El canal vence con el token.** El guard valida el access token **una sola vez**, al abrir la conexión. Si el
   canal viviera para siempre, una conexión autorizada por un token vencido o revocado seguiría recibiendo eventos.
   Por eso el servidor la cierra en el `exp` del token. `EventSource` reconecta solo; si la cookie del access ya
   venció, la reconexión recibe `401`, el front refresca y reabre. En el log se ve una vez por TTL.
4. **Jitter en los avisos a todos.** Si 50 000 clientes reciben "refresca" en el mismo milisegundo, el endpoint de
   refresh recibe 50 000 requests a la vez (*thundering herd*). El evento de un `broadcast()` lleva
   `maxDelayMs: 3000` y cada cliente espera un tiempo al azar entre 0 y 3 s. Los avisos individuales llevan 0.
5. **Heartbeat.** Cada 25 s el servidor manda un evento `ping`. Muchos proxies y balanceadores cortan las conexiones
   que no transmiten nada durante 30–60 s.

### Frontend (React)

| Archivo | Capa React | Qué aporta al concepto |
|---|---|---|
| `apps/web/src/api/serverEvents.ts` | infraestructura | Abre el `EventSource`, escucha `refresh` (espera el jitter y llama a `refreshAccessToken()`), y reabre el canal si el navegador se rinde. |
| `apps/web/src/App.tsx` | componente | Un `useEffect` enciende el canal cuando hay sesión y lo apaga en la limpieza. |
| `apps/web/src/components/token-lab/PushChannelCard.tsx` | componente | Estado del canal, cuándo lo cerrará el servidor y los avisos recibidos. |
| `apps/web/src/components/PushAdminCard.tsx` | componente | Conexiones abiertas por usuario y **Pedir a todos que refresquen**. |

Tres cosas del front:

- **`EventSource` no permite headers.** No hay forma de mandar `Authorization: Bearer`. Funciona porque desde la rama
  06 el access token va en una cookie, que el navegador adjunta solo. Con tokens en `localStorage` habría que pasar el
  token en la URL (`/events?token=…`), y las URLs terminan en logs y en el historial.
- **Dos tipos de error.** Si el stream termina normalmente, `onerror` llega con `readyState === CONNECTING`: el
  navegador ya está reintentando y no hay que hacer nada. Si la reconexión recibe un error HTTP (un `401`), llega con
  `CLOSED`: el navegador se rindió y el front tiene que refrescar y abrir otro `EventSource`. Tras tres fallos
  seguidos deja de intentar.
- **Varias pestañas.** Cada pestaña abre su propio canal y recibe su propio aviso. El lock entre pestañas (ramas 02 y
  06) evita que dos refresquen a la vez con el mismo refresh token: una refresca y la otra adopta el resultado.

## 3. Diagrama de secuencia

```mermaid
sequenceDiagram
    autonumber
    participant O as Pestaña (operador)
    actor Adm as Admin
    participant A as NestJS API
    participant H as Registro de conexiones

    O->>A: GET /api/events (Cookie: access_token)
    A->>A: AccessTokenGuard (una vez)
    A->>H: registrar conexión (usuario 2, cierra en exp)
    A-->>O: event: hello { closesAt }
    Note over O,A: La respuesta queda abierta

    Adm->>A: PATCH /admin/users/2/role { ADMIN }
    A->>A: UPDATE users SET role = 'ADMIN'
    A->>H: notifyUser(2, ROLE_CHANGED)
    H-->>O: event: refresh { reason: ROLE_CHANGED }
    O->>A: POST /auth/refresh (cookie)
    A-->>O: 200 Set-Cookie + claims { role: ADMIN }
    Note over O: La UI muestra ADMIN ~100 ms después del clic

    Note over A,H: Llega el exp del token que abrió el canal
    A-->>O: fin del stream
    O->>A: GET /api/events (reconexión automática)
    A-->>O: 401 (la cookie del access ya venció)
    O->>A: POST /auth/refresh
    A-->>O: 200 Set-Cookie
    O->>A: GET /api/events (cookie nueva)
    A-->>O: event: hello
```

## 4. Trade-off: qué gana y qué cuesta

| | |
|---|---|
| ✅ **Latencia** | El cambio llega en milisegundos a los clientes conectados, sin esperar a una request ni a `exp`. |
| ✅ **Reutiliza todo** | El aviso solo dispara un refresh; la seguridad sigue en el servidor (rotación, versión, corte, denylist). |
| ✅ **Simple frente a WebSocket** | HTTP normal, unidireccional, reconexión automática, pasa por proxies como cualquier respuesta. |
| ❌ **Estado en el servidor** | Una conexión abierta por pestaña. Memoria y descriptores de archivo en cada instancia. |
| ❌ **Varias instancias** | El registro vive en memoria. Si el admin pega a la instancia A y la conexión del usuario está en la B, el aviso no llega. Hace falta un bus: Redis pub/sub, NATS, SNS/SQS… cada instancia se suscribe y reenvía a sus conexiones locales. |
| ❌ **No es una garantía** | Una pestaña desconectada (portátil cerrado, red caída) no recibe el aviso. Por eso **no reemplaza** a las ramas anteriores: es una optimización de latencia encima de ellas. La seguridad la siguen dando los `401`. |
| ❌ **Límite de conexiones** | Con HTTP/1.1, el navegador abre como mucho ~6 conexiones por origen. Cada pestaña con SSE consume una: con 6 pestañas, la séptima se queda esperando. HTTP/2 (multiplexa) o compartir una sola conexión entre pestañas (`SharedWorker`, o una pestaña "líder" con `BroadcastChannel`) lo resuelven. |
| ❌ **Infraestructura** | Los timeouts de inactividad de balanceadores y proxies (AWS ALB: 60 s por defecto) obligan al heartbeat. Algunos proxies almacenan la respuesta en buffer y hay que desactivarlo (`X-Accel-Buffering: no` en nginx). En AWS Lambda detrás de API Gateway las conexiones largas no son viables. |

### SSE, WebSocket o polling

| | Dirección | Reconexión | Encaja cuando… |
|---|---|---|---|
| **Polling** (`GET /changes` cada N s) | cliente → servidor | trivial | Pocos clientes, latencia de N segundos aceptable, cero infraestructura nueva. |
| **SSE** (esta rama) | servidor → cliente | automática (`EventSource`) | El servidor solo necesita **avisar**. Es nuestro caso. |
| **WebSocket** | bidireccional | a mano | El cliente también manda mensajes en tiempo real (chat, colaboración). Más pesado de operar. |
| **Push del sistema** (Web Push) | servidor → dispositivo | la gestiona el SO | Hay que avisar con la pestaña cerrada. No sirve para refrescar una sesión. |

### Decisiones de esta rama

| Decisión | Alternativa | Por qué |
|---|---|---|
| Un único evento `refresh` | Eventos con datos (`role-changed { role }`, `logout`) | No hay dos fuentes de verdad ni datos sensibles en el canal; el refresh ya sabe resolver todos los casos. |
| Cerrar el canal en el `exp` del token | Dejarlo abierto mientras el cliente esté conectado | Una autorización no debería durar más que la credencial que la otorgó. El costo es un ciclo de reconexión por TTL. |
| Avisar a todas las pestañas del usuario al revocar una sesión | Mapear conexión → sesión | El refresh token es opaco y vive en una cookie: mapearlo exigiría más estado. El refresh de más es barato. |
| Registro en memoria | Redis pub/sub | Una sola instancia en el laboratorio. La interfaz (`notifyUser`, `broadcast`) es la misma que tendría con un bus. |
| `ServerEventsModule` global + `EventsModule` aparte | Un solo módulo | `AuthModule` necesita el servicio para avisar, y el controller necesita el guard de `AuthModule`: en un solo módulo habría un ciclo. |
| Sin proactividad ante `exp` | Avisar "refresca" unos segundos antes de que venza el token | Sería un refresco proactivo empujado por el servidor (cero `401` en el log). Se deja como ejercicio: la rama se centra en avisar **cambios**. |

## 5. Escenario paso a paso en el Token Lab

Requisitos: `npm run db:reset` y `npm run dev`. Abre http://localhost:5173. Para ver también el cierre del canal sin
esperar un minuto:

```bash
ACCESS_TOKEN_TTL_SECONDS=10 npm run dev
```

**A. El rol cambia al instante**

1. En una ventana de incógnito, **entra como operador**. La tarjeta **Canal push (SSE)** dice *conectado*.
2. En la ventana normal, **entra como admin** → **Admin** → **→ ADMIN** en la fila del operador.
3. En incógnito, sin tocar nada: el log muestra `PUSH Servidor: "refresca ahora" (ROLE_CHANGED)` → `200 REFRESH`, y la
   etiqueta de rol arriba a la derecha pasa a **ADMIN**. **GET /lab/admin-report** ya responde `200`.
4. Vuelve a ponerlo en **OPERATOR** y mira el mismo efecto al revés.

Compáralo con la rama 01, donde este escenario necesitaba esperar a que expirara el access token.

**B. Expulsado sin tocar nada**

1. Con el operador en incógnito, como admin pulsa **invalidar sesiones** en su fila.
2. La ventana del operador va sola a la pantalla de login: `PUSH (TOKEN_VERSION)` → `401 REFRESH_REVOKED` → `FIN`.
3. Repite con **salir de todos lados** desde una segunda pestaña del operador: la primera también vuelve al login.

**C. Jitter**

1. Abre dos pestañas del operador (misma ventana de incógnito) y una del admin.
2. Como admin, **Admin** → tarjeta **Canal push (SSE)** → **Pedir a todos que refresquen**.
3. En cada pestaña el log dice `→ espero N ms (jitter)` con un N distinto, y el `REFRESH` llega después de esa espera.
4. Prueba también **Todos deben refrescar** en la tarjeta **Corte global**: el mismo efecto, con motivo `GLOBAL_CUTOFF`.

**D. El canal vence con el token** (con `ACCESS_TOKEN_TTL_SECONDS=10`)

1. Como operador, mira la tarjeta del canal: *el servidor la cierra en Ns*.
2. Al llegar a cero: `PUSH Canal SSE rechazado al reconectar (access token vencido) → refresco y reabro` →
   `200 REFRESH` → `PUSH Canal SSE abierto`.
3. En DevTools → Network, filtra por `events`: verás una request por cada ciclo, de tipo `eventsource`.

**E. Desde la terminal**

Con un access token (cópialo de DevTools → Application → Cookies → `access_token`):

```bash
curl -N http://localhost:3000/api/events -H "Authorization: Bearer <PEGA_AQUI>"
```

`-N` desactiva el buffer de curl: verás `event: hello` y, cuando el admin cambie algo de ese usuario, `event: refresh`.
La conexión se corta sola cuando vence el token.

Los tests `apps/api/test/07-push-refresh.e2e-spec.ts` automatizan los escenarios del servidor con un cliente SSE
mínimo (`test/sse-client.ts`), porque `EventSource` no existe en Node. Comprobé que fallan si se quita el aviso al
cambiar el rol, si el canal no se cierra en el `exp` o si una conexión cerrada no sale del registro.

## 6. Preguntas de entrevista

1. Un admin le quita permisos a un usuario y producto quiere que la UI lo refleje en menos de un segundo. Ya tienes
   access tokens de 1 minuto y refresh tokens. ¿Qué agregas y qué **no** cambias?
2. Despliegas esta solución en 8 instancias detrás de un balanceador. ¿Qué se rompe y cómo lo arreglas?
3. ¿Por qué el servidor manda "refresca" y no directamente el rol nuevo o un "estás fuera"?

---

### Respuestas

**1.** Un canal de servidor a cliente: SSE es lo más simple (o WebSocket si ya existe uno). Al cambiar los
permisos, el servidor avisa a las conexiones de ese usuario y el cliente refresca de inmediato, recibiendo un access
token con los permisos nuevos. Lo que **no** cambia: la autorización sigue en el servidor y los mecanismos de
revocación siguen siendo la garantía. El canal es una optimización de latencia de la UI; un cliente desconectado no
recibe el aviso y debe seguir chocando con un `401` o con el TTL. Si el requisito fuera de **seguridad** ("que no
pueda ejecutar ninguna acción de admin un segundo después"), lo que hace falta es comprobar en el servidor
(`tokenVersion` o leer el rol de la DB en las operaciones sensibles), no un push.

**2.** El registro de conexiones vive en la memoria de cada instancia. El `PATCH` del admin lo atiende una instancia
y la conexión SSE del usuario puede estar en otra: el aviso no llega. Se arregla con un bus de mensajes: la acción
publica "refrescar usuario 42" en Redis pub/sub (o NATS, Kafka, SNS+SQS), todas las instancias están suscritas y
cada una reenvía a sus conexiones locales. Además: heartbeat por debajo del timeout de inactividad del balanceador,
conexiones repartidas al desplegar (al reiniciar una instancia, sus clientes reconectan a la vez, así que conviene
jitter en el `retry`), límites de conexiones por instancia y HTTP/2 para no agotar las 6 conexiones por origen del
navegador.

**3.** Porque así el canal no es una fuente de verdad. Si el evento dijera "tu rol es ADMIN", el cliente tendría que
confiar en él y aplicarlo, y tendríamos dos caminos para cambiar el estado de la sesión que podrían desincronizarse.
"Refresca" fuerza a pasar por el endpoint que ya valida todo (rotación, versión, corte, denylist) y que devuelve un
token firmado: el resultado es el mismo que si el cliente hubiera refrescado por su cuenta. Además es idempotente
(recibirlo dos veces no hace daño), no lleva datos sensibles y un mismo evento cubre todos los casos: el cliente no
necesita saber **por qué** debe refrescar, solo **que** debe hacerlo.
