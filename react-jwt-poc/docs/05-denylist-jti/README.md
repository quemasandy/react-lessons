# Rama 05-denylist-jti · Revocar UN access token concreto

> **Objetivo de la rama:** poder decir "este token, y solo este, deja de valer ahora". Sin cerrar la sesión del
> usuario, sin tocar sus otros dispositivos y sin afectar a nadie más.

---

## 1. El problema que resuelve

Las ramas anteriores revocan en bloque:

| Rama | Qué revoca | Alcance |
|---|---|---|
| 02 | Una familia de refresh tokens | Una sesión, pero el access token sigue vivo hasta su `exp` |
| 03 | Todo lo de un usuario (`tokenVersion`) | Todos sus dispositivos |
| 04 | Todo lo emitido antes de una fecha | Todos los usuarios |

Ninguna sirve para estos casos:

- **Un access token se filtró.** Apareció en un log, en una captura de pantalla de un ticket de soporte o en un
  `curl` pegado en Slack. Quieres matar **ese** token. Con la rama 03 cerrarías todas las sesiones del usuario, y con
  la 04, las de todo el mundo.
- **Logout que no deja cabos sueltos.** Desde la rama 01 el logout revoca el refresh token, pero el access token
  sigue valiendo hasta su `exp` (≤ 1 min aquí; 15 min o 1 h en muchos sistemas). Si alguien lo copió, sigue entrando.

Para referirse a un token concreto hace falta un **identificador**. El estándar JWT ya lo define: el claim `jti`
(*JWT ID*, RFC 7519 §4.1.7). Revocar es guardar ese `jti` en una **denylist** (lista de denegados), y el guard la
consulta en cada request.

El detalle que hace viable la idea: **cada fila solo hace falta hasta que el token expira.** Después, la firma ya lo
rechaza por `exp`. La lista nunca crece más allá de "los tokens revocados en el último TTL".

## 2. Cómo funciona (recorrido por el código)

### Backend (NestJS)

| Archivo | Capa Nest | Qué aporta al concepto |
|---|---|---|
| `apps/api/src/auth/auth.service.ts` | service | Cada access token sale con `jti: randomUUID()`. El logout recibe también el access token y lo revoca. |
| `apps/api/prisma/schema.prisma` | persistencia | `RevokedAccessToken`: `jti` (clave primaria), `expiresAt`, `reason`, `userId` (opcional). Índice por `expiresAt` para la limpieza. |
| `apps/api/src/auth/access-token-denylist.service.ts` | service | **El corazón de la rama.** `isRevoked(jti)`, `revokeToken(token)` (con el token completo), `revokeJti(jti)` (solo con el id) y la limpieza periódica. |
| `apps/api/src/auth/access-token.guard.ts` | guard | Consulta la denylist en paralelo con la `tokenVersion` (rama 03) → `401 TOKEN_REVOKED`. |
| `apps/api/src/auth/auth.controller.ts` | controller | `POST /auth/revoke { token }`, sin guard, al estilo de RFC 7009. `POST /auth/logout` acepta `accessToken`. |
| `apps/api/src/admin/admin.controller.ts` | controller | `POST /admin/access-tokens/revoke { jti }` y `GET /admin/access-tokens/revoked`. |

Cinco detalles que vale la pena mirar:

1. **Dos formas de revocar, dos fechas de expiración.**
   - Con el **token completo** (`/auth/revoke`, logout), el servidor verifica la firma y lee el `exp` real: la fila
     vive exactamente hasta ese instante. Un test lo comprueba.
   - Con **solo el `jti`** (el admin no tiene el token), el servidor no conoce el `exp`. Usa una cota superior:
     ningún access token vive más que el TTL configurado, así que guarda la fila `ahora + TTL`.
2. **`/auth/revoke` no lleva guard.** Sigue la idea de RFC 7009 (*OAuth 2.0 Token Revocation*): tener el token ya
   prueba que puedes matarlo, porque es justamente lo que haría falta para usarlo. Lo que **sí** se exige es una firma
   válida; si no, cualquiera podría llenar la denylist con `jti` inventados. Responde siempre `200`, también ante un
   token falso o vencido, para no darle pistas a quien prueba tokens. Un test comprueba que, si se cambia la
   verificación por un simple `decode`, se guardan filas basura.
3. **Dos consultas en paralelo.** El guard ya leía `tokenVersion` (rama 03). La denylist es otra búsqueda por clave
   primaria, independiente de la primera, así que van juntas en un `Promise.all`: la request espera la más lenta, no
   la suma.
4. **`TOKEN_REVOKED` es refrescable.** Se revocó un *token*, no la *sesión*. El front refresca y obtiene un token
   nuevo, con otro `jti`. El atacante que solo copió el access token queda fuera, porque no tiene refresh token. En
   un logout, el refresh también está revocado, así que el intento falla y se termina en el login.
5. **La limpieza no es seguridad, es higiene.** Un `setInterval` (cada `DENYLIST_PURGE_SECONDS`, 60 por defecto)
   borra las filas vencidas. Si no corriera, nada se rompería: esos tokens ya los rechaza `exp`. Solo evita que la
   tabla crezca. Con Redis ni siquiera hace falta: `SET revoked:<jti> 1 EX <segundos hasta exp>` se borra solo. El
   timer usa `unref()` para no mantener vivo el proceso cuando todo lo demás terminó, por ejemplo en los tests.

Un token **sin** `jti` (emitido antes de esta rama) pasa el filtro: no hay forma de referirse a él. Al cabo de un
TTL ya no quedan tokens así.

### Frontend (React)

| Archivo | Capa React | Qué aporta al concepto |
|---|---|---|
| `apps/web/src/api/client.ts` | infraestructura | `TOKEN_REVOKED` se suma a los códigos refrescables. |
| `apps/web/src/App.tsx` | componente | **salir** manda el refresh token **y** el access token. |
| `apps/web/src/components/token-lab/StolenAccessToken.tsx` | componente | Simulador: el atacante copia el access token, lo usa, se revoca, vuelve a intentarlo. |
| `apps/web/src/components/DenylistCard.tsx` | componente | Revocar por `jti` y ver la denylist con la cuenta regresiva hasta que cada fila se pueda borrar. |
| `apps/web/src/components/token-lab/ClaimsTable.tsx` | componente | Explica el claim `jti`. |

## 3. Diagrama de secuencia

```mermaid
sequenceDiagram
    autonumber
    participant V as Front (dueño)
    actor X as Atacante
    participant A as NestJS API
    participant DB as SQLite

    V->>A: POST /auth/login
    A-->>V: access { jti: J1, exp: 12:01 } + refresh token
    Note over X: Copia el access token J1 (no tiene el refresh)

    X->>A: GET /lab/ping (J1)
    A->>DB: ¿J1 en la denylist? no · tokenVersion OK
    A-->>X: 200

    V->>A: POST /auth/revoke { token: J1 }
    A->>A: verificar firma, leer exp = 12:01
    A->>DB: INSERT RevokedAccessToken (J1, expiresAt 12:01)
    A-->>V: 200 { revoked: true }

    X->>A: GET /lab/ping (J1)
    A->>DB: ¿J1 en la denylist? sí
    A-->>X: 401 TOKEN_REVOKED
    Note over X: Sin refresh token: fuera

    V->>A: GET /lab/ping (J1)
    A-->>V: 401 TOKEN_REVOKED
    V->>A: POST /auth/refresh
    A-->>V: access { jti: J2 } + refresh nuevo
    V->>A: GET /lab/ping (J2, reintento)
    A-->>V: 200

    Note over DB: 12:01: J1 expira. La limpieza borra la fila (ya no protege nada)
```

## 4. Trade-off: qué gana y qué cuesta

| | |
|---|---|
| ✅ **Granularidad** | La más fina posible: **un token**. No toca la sesión, ni otros dispositivos, ni otros usuarios. |
| ✅ **Latencia de revocación** | Inmediata. |
| ✅ **Logout completo** | El access token muere con la sesión, sin esperar a `exp`. |
| ✅ **Estado acotado** | Solo los tokens revocados **y aún no vencidos**. El tamaño máximo es "revocaciones por TTL": con TTL de 1 min y 1000 logouts por minuto, ~1000 filas. |
| ❌ **Consultas por request** | Una búsqueda más en **cada** request, aunque casi nunca encuentre nada. Junto con la de `tokenVersion` (en paralelo), el guard ya no es stateless. |
| ❌ **El TTL importa** | Con access tokens de 24 h (rama 00), la denylist tendría que guardar cada revocación un día entero. La denylist **complementa** un TTL corto, no lo reemplaza. |
| ❌ **Hay que conocer el `jti`** | El admin no ve los tokens emitidos (son stateless). Necesita que alguien le pase el `jti` o el token. Para "todos los tokens de este usuario" está la rama 03. |
| ❌ **Disponibilidad** | Si la denylist no responde, el guard falla cerrado (como en la rama 03). |

### En producción

| Opción | Costo por request | Comentario |
|---|---|---|
| Tabla en la DB (esta rama) | 1 búsqueda por clave primaria | Simple; hay que limpiar las filas vencidas. |
| Redis con `EX` | 1 `EXISTS` (red, sub-milisegundo) | Lo más habitual. La expiración la hace Redis. |
| Copia en memoria + pub/sub | 0 | La lista es pequeña (acotada por el TTL), así que cabe entera en cada instancia. Cada revocación se publica y todas actualizan su copia. |
| Filtro de Bloom delante | ~0 en el caso común | Responde "seguro que no está" sin ir a Redis; solo los posibles positivos se confirman. Útil a mucho volumen. |

### Decisiones de esta rama

| Decisión | Alternativa | Por qué |
|---|---|---|
| Denylist (guardar lo revocado) | Allowlist (guardar todo lo emitido y aceptar solo eso) | La allowlist es, en la práctica, una tabla de sesiones: cada request válida depende de una fila. La denylist solo guarda las excepciones. Ver la pregunta 3. |
| `jti` = UUID v4 aleatorio | Contador, hash del token | No revela cuántos tokens se emitieron y no hace falta coordinar entre instancias. |
| `/auth/revoke` sin guard y con respuesta siempre `200` | Exigir autenticación | Es lo que recomienda RFC 7009: quien tiene el token puede revocarlo, y la respuesta no confirma si el token era válido. |
| `TOKEN_REVOKED` refrescable | Ir al login | La revocación es de un token, no de la sesión. Si la sesión también murió, el refresh falla y se llega al login igual. |
| Limpieza con `setInterval` | `@nestjs/schedule` (cron con decoradores) | Una dependencia menos y se ve todo en un archivo. `@nestjs/schedule` es la opción idiomática si ya tienes otras tareas programadas. |
| Tabla en SQLite | Redis | Para no agregar infraestructura al laboratorio. La interfaz del servicio (`isRevoked`, `revoke…`, `purge`) es la misma que tendría con Redis. |

## 5. Escenario paso a paso en el Token Lab

Requisitos: `npm run db:reset` (hay una migración nueva) y `npm run dev`. Abre http://localhost:5173.

**A. Un access token robado**

1. **Entra como operador** y pulsa **limpiar** en el log. En la tabla de *Claims* aparece `jti`.
2. En la tarjeta **Access token robado**, pulsa **1. El atacante copia mi access token**.
3. Pulsa **2. El atacante llama a GET /lab/ping** → `200 ATACANTE`. Con un JWT "puro", esto seguiría hasta `exp`.
4. Pulsa **3. Revocar ese token** → `200 POST /auth/revoke`.
5. Vuelve a pulsar **2** → `401 ATACANTE TOKEN_REVOKED`. El atacante no tiene refresh token: se acabó.
6. En *Sondas*, pulsa **GET /lab/ping** (es tu pestaña, con el mismo token): `401 TOKEN_REVOKED` → `INFO … revocado (jti)` →
   `200 REFRESH` → `200 RETRY`. El `jti` en *Claims* cambió.
7. Pulsa **2** otra vez: el atacante sigue fuera, aunque tú sigues dentro.

**B. El admin revoca por `jti`**

1. Deja al operador en una ventana de incógnito. Copia el valor de `jti` de su tabla de *Claims*.
2. En la ventana normal, **entra como admin** → **Admin** → tarjeta **Denylist de access tokens**.
3. Pega el `jti` y pulsa **revocar jti**. La fila aparece con usuario *desconocido* (solo se mandó el id) y la cuenta
   regresiva arranca en el TTL completo (60 s).
4. En incógnito, **GET /lab/ping** → `401 TOKEN_REVOKED` → `REFRESH` → `RETRY`.

**C. Logout inmediato**

1. Entra como operador. Copia el access token de la tarjeta *Access token*.
2. Pulsa **salir**.
3. Desde la terminal, usa el token copiado:

   ```bash
   curl -s http://localhost:3000/api/lab/ping -H "Authorization: Bearer <PEGA_AQUI>"
   ```

   Responde `401 TOKEN_REVOKED`. Hasta la rama 04, este mismo experimento devolvía `200` hasta que el token expiraba.

**D. La lista se vacía sola**

En la tarjeta de la denylist, mira la columna *se borra en*. Cuando llega a cero, la fila pasa a *ya expiró: espera
la limpieza* (pulsa **recargar**). En menos de 60 s más desaparece, y en la terminal de la API verás
`Denylist: N jti vencidos eliminados`. Para verlo más rápido:

```bash
ACCESS_TOKEN_TTL_SECONDS=15 DENYLIST_PURGE_SECONDS=10 npm run dev
```

Los tests `apps/api/test/05-denylist-jti.e2e-spec.ts` automatizan los escenarios (`npm test`). Comprobé que cinco de
ellos fallan si se desactiva el chequeo del guard, y uno si `revokeToken` deja de verificar la firma.

## 6. Preguntas de entrevista

1. Un access token de un usuario aparece en un log público. ¿Cómo lo invalidas sin cerrar la sesión de ese usuario ni
   la de nadie más?
2. Una denylist de tokens revocados, ¿no crece para siempre? ¿Cuánto ocupa en el peor caso y de qué depende?
3. Si ya consultas una lista en cada request, ¿por qué no guardar todos los tokens emitidos (allowlist) y aceptar solo
   esos? ¿Y por qué no usar directamente sesiones opacas?

---

### Respuestas

**1.** Cada access token lleva un `jti` único. Se agrega ese `jti` a una denylist que el guard consulta en cada
request, con una expiración igual al `exp` del token (después ya no hace falta: la firma lo rechaza sola). El dueño,
al recibir `401 TOKEN_REVOKED`, refresca y obtiene un token con otro `jti`; quien solo tiene el access token filtrado
queda fuera. Si hay motivos para pensar que también se filtró el refresh token, hay que revocar además la sesión
(familia de refresh tokens). Y, como siempre, revisar por qué terminó un token en un log: lo correcto es que los logs
no registren el header `Authorization`.

**2.** No crece para siempre porque cada entrada vence con el token al que se refiere: una vez pasado su `exp`, el
token ya es inválido por sí mismo y la entrada se puede borrar (Redis lo hace solo con `EX`). El tamaño máximo es,
aproximadamente, la cantidad de revocaciones que ocurren durante un TTL de access token. Por eso depende sobre todo
del TTL: con tokens de 1 minuto la lista es diminuta, con tokens de 24 horas puede ser grande. Es otra razón para
que los access tokens vivan poco. Un caso a cuidar: si se revoca solo con el `jti` sin conocer el `exp`, hay que
guardar la entrada el TTL máximo.

**3.** Una allowlist de todos los tokens emitidos convierte cada request en una consulta que **tiene** que encontrar
una fila: es una tabla de sesiones. En ese punto el JWT ya no aporta mucho, y un id de sesión opaco sería más simple
(más corto, sin datos legibles, revocable borrando la fila). La denylist es distinta: solo guarda las excepciones,
casi todas las consultas responden "no está", es pequeña y acotada por el TTL, y por eso se puede cachear entera,
replicar en memoria o poner detrás de un filtro de Bloom, y llegar a costo casi cero. Si el sistema necesita
revocación inmediata de **todo** y siempre va a consultar algo, las sesiones opacas son una opción perfectamente
válida. El JWT gana cuando hay muchos servicios que deben validar sin hablar con la DB de sesiones y la revocación
individual es la excepción.
