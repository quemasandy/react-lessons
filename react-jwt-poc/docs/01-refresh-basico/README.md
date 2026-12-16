# Rama 01-refresh-basico · Access token de 1 min + refresh token en la DB

> **Objetivo de la rama:** separar el token en dos. Uno **corto y stateless** para cada request, y otro **largo y
> con estado en el servidor** que solo sirve para pedir el siguiente. Al renovar, los permisos salen de la DB.

---

## 1. El problema que resuelve

En `00-base` el token vivía 24 h y llevaba el rol adentro: un cambio de rol, un bloqueo o un logout tardaban hasta
24 h en aplicarse. Acortar el token a 1 minuto lo arregla… pero obligaría a pedir la contraseña cada minuto.

La salida es tener **dos credenciales con trabajos distintos**:

| | Access token | Refresh token |
|---|---|---|
| Formato | JWT firmado (lleva `sub`, `email`, `role`) | 32 bytes aleatorios, **opaco** |
| Vida | **1 minuto** | **7 días** |
| Dónde se valida | En memoria: firma + `exp` (0 consultas a la DB) | En la DB: ¿existe su hash, no está revocado, no expiró? |
| Para qué sirve | Llamar a la API | Solo para `POST /auth/refresh` |
| Se envía | En cada request | Solo cuando el access expira |

Resultado: un cambio de rol se aplica en **≤ 1 minuto** (el próximo refresh lee el rol de la DB) y el logout
**revoca de verdad** la sesión en el servidor.

## 2. Cómo funciona (recorrido por el código)

### Backend (NestJS)

| Archivo | Capa Nest | Qué aporta al concepto |
|---|---|---|
| `apps/api/prisma/schema.prisma` | persistencia | Modelo `RefreshToken`: `tokenHash` único, `expiresAt`, `revokedAt`, `lastUsedAt`. Una fila por sesión. |
| `apps/api/src/common/token-crypto.ts` | utilidad | `generateOpaqueToken()` (256 bits aleatorios) y `sha256()`. |
| `apps/api/src/auth/refresh-token.service.ts` | service | Emite, valida y revoca refresh tokens. Es el único que toca la tabla. |
| `apps/api/src/auth/auth.service.ts` | service | `refresh()`: valida el refresh token y **relee el usuario de la DB** antes de firmar el nuevo access token. |
| `apps/api/src/auth/auth.controller.ts` | controller | `POST /auth/refresh` y `POST /auth/logout` **sin** `AccessTokenGuard`: la credencial es el refresh token del body. |
| `apps/api/src/admin/admin.controller.ts` | controller | `GET /admin/sessions` y `POST /admin/sessions/:id/revoke`. |
| `apps/api/src/config.ts` | config | `accessTokenTtlSeconds = 60`, `refreshTokenTtlSeconds = 7 días` (configurables por variable de entorno). |

`AccessTokenGuard` y `RolesGuard` **no cambian**: siguen sin consultar la DB. Lo que cambió es que ahora el token
que validan tiene como mucho 1 minuto.

### Frontend (React)

| Archivo | Capa React | Qué aporta al concepto |
|---|---|---|
| `apps/web/src/api/client.ts` | infraestructura | **El interceptor.** Si una request recibe `401 TOKEN_EXPIRED`: refresca **una vez** y **reintenta una vez**. Si el refresh falla, cierra la sesión. |
| `apps/web/src/auth/session.ts` | store | Guarda access + refresh token (en `localStorage`; la rama 06 lo cambia). |
| `apps/web/src/components/token-lab/RefreshTokenCard.tsx` | componente | Muestra el refresh token opaco y un botón **Refrescar ahora**. |
| `apps/web/src/components/token-lab/Probes.tsx` | componente | Botón **3 en paralelo** y **sonda automática** cada 15 s. |
| `apps/web/src/components/SessionsTable.tsx` | componente | Lista de sesiones con el hash y botón **revocar**. |

Tres detalles del interceptor que suelen preguntar en entrevistas:

1. **Solo refresca con `TOKEN_EXPIRED`.** Un `403` (no tienes permiso) o un `TOKEN_INVALID` (firma rota) no se arreglan con un token nuevo: refrescar ahí solo genera tráfico.
2. **Reintenta una sola vez.** Si el reintento vuelve a fallar, el error sube. Sin esa regla, un servidor que siempre responde 401 provoca un bucle infinito.
3. **Single-flight.** Si tres requests reciben 401 a la vez, las tres esperan **la misma promesa** de refresh: sale un solo `POST /auth/refresh`. En la rama 02 esto deja de ser una optimización y pasa a ser obligatorio (con rotación, dos refresh simultáneos con el mismo token parecen un robo).

## 3. Diagrama de secuencia

```mermaid
sequenceDiagram
    autonumber
    participant W as React (client.ts)
    participant A as NestJS API
    participant DB as SQLite

    W->>A: POST /auth/login
    A->>DB: crear RefreshToken { tokenHash: sha256(rt), expiresAt: +7d }
    A-->>W: accessToken (exp +1 min, role ADMIN) + refreshToken (opaco)

    Note over DB: Un admin cambia el rol a OPERATOR

    W->>A: GET /lab/admin-report (access aún vigente)
    Note over A: Guard sin DB: role ADMIN ✔
    A-->>W: 200 (ventana de ≤ 1 min)

    Note over W: …pasa 1 minuto…

    W->>A: GET /lab/admin-report
    A-->>W: 401 TOKEN_EXPIRED
    W->>A: POST /auth/refresh { refreshToken }
    A->>DB: buscar sha256(refreshToken): ¿existe, no revocado, no expirado?
    A->>DB: leer usuario → role OPERATOR
    A-->>W: accessToken nuevo (role OPERATOR)
    W->>A: GET /lab/admin-report (reintento con el token nuevo)
    A-->>W: 403 INSUFFICIENT_ROLE ✅
```

## 4. Trade-off: qué gana y qué cuesta

| | |
|---|---|
| ✅ **Consultas a DB por request normal** | **0.** Solo `/auth/refresh` consulta la DB (≈ 1 vez por minuto y usuario activo). |
| ✅ **Permisos frescos** | Un cambio se aplica en ≤ TTL del access token (1 min). |
| ✅ **Logout real** | Revocar el refresh token impide renovar. |
| ✅ **Visibilidad** | La tabla de sesiones permite ver y cortar dispositivos ("cerrar sesión en este dispositivo"). |
| ❌ **Estado en servidor** | Una fila por sesión: hay que limpiar las expiradas (un job periódico en producción). |
| ❌ **Ventana residual** | Durante ≤ 1 min, un access token revocado o con permisos viejos sigue valiendo. |
| ❌ **Robo del refresh token** | Si alguien lo roba, puede renovar durante **7 días** sin que nadie lo note: el mismo token sirve una y otra vez. → **Rama 02.** |
| ❌ **Complejidad en el cliente** | Interceptor, reintento, single-flight y manejo del fin de sesión. |
| ❌ **Carga** | Con TTL de 1 min, cada usuario activo hace ~60 refresh por hora. Elegir el TTL es elegir entre carga y frescura (5–15 min es habitual en producción). |

### Decisiones de esta rama

| Decisión | Alternativa | Por qué |
|---|---|---|
| Refresh token **opaco** | Refresh token **JWT** | Igual hay que mirarlo en la DB para poder revocarlo, así que firmarlo no aporta. Opaco = no filtra información y no se puede validar "a ciegas" por error. |
| Hash con **SHA-256** | bcrypt / scrypt | Con 256 bits de entropía no hay diccionario que probar. Y SHA-256 es determinista: permite `WHERE tokenHash = ?` con índice único. bcrypt usa sal aleatoria y obligaría a recorrer todas las filas. |
| `revokedAt` (fecha) | Borrar la fila | Queda historial y, en la rama 02, permite **detectar la reutilización** de un token revocado. |
| Refrescar **al recibir 401** | Refresco proactivo con un timer antes de `exp` | El reactivo es más simple y robusto (relojes desfasados, pestañas dormidas). El proactivo evita el 401 inicial; la rama 07 lleva la idea más lejos con push. |
| TTL por variable de entorno | Constante | Para el laboratorio: `ACCESS_TOKEN_TTL_SECONDS=10 npm run dev` acelera los experimentos. |

## 5. Escenario paso a paso en el Token Lab

Requisitos: `npm run db:reset` (hay una migración nueva) y `npm run dev`. Abre http://localhost:5173.

> 💡 Para no esperar un minuto en cada paso, puedes arrancar con un access token de 10 s:
> ```bash
> ACCESS_TOKEN_TTL_SECONDS=10 npm run dev
> ```

**A. Ver el ciclo 401 → refresh → reintento**

1. **entrar como admin**. Verás dos tarjetas: *Expiración* (1 min) y *Refresh token* (una cadena sin puntos: no es un JWT).
2. Espera a que *Expiración* llegue a `EXPIRADO`.
3. Pulsa **GET /lab/ping**. En el log, de abajo hacia arriba:
   `401 TOKEN_EXPIRED` → `INFO` → `200 REFRESH POST /auth/refresh` → `200 RETRY GET /lab/ping`.
   Fíjate en que la cuenta regresiva se reinicia y el `iat` del payload cambió.

**B. El cambio de rol ahora sí llega**

1. Pestaña **Admin** → en tu fila, **→ OPERATOR**.
2. Vuelve a **Token Lab** → **GET /auth/me**: rojo (token `ADMIN`, DB `OPERATOR`). **GET /lab/admin-report** → `200`. Es la ventana residual.
3. Marca **Sonda automática** y espera. Cuando el access token expire, verás `REFRESH` en el log, y el badge del header cambia a `OPERATOR`.
4. **GET /lab/admin-report** → `403 INSUFFICIENT_ROLE`. (También puedes pulsar **Refrescar ahora** para no esperar.)

**C. Single-flight**

1. Con el access token `EXPIRADO`, pulsa **3 en paralelo**.
2. En el log: **tres** `401`, **un solo** `REFRESH` y **tres** `RETRY`.

**D. Revocar la sesión de otra persona**

1. Abre una ventana de incógnito (otro "dispositivo") y entra como **operador**.
2. En la ventana normal, como admin: **Admin → Sesiones**. Mira la columna *hash*: eso es todo lo que hay en la DB. Pulsa **revocar** en la fila del operador.
3. En incógnito, **GET /lab/ping** → todavía `200` (su access token sigue vigente).
4. Cuando expire, **GET /lab/ping** → `401 TOKEN_EXPIRED` → `401 REFRESH REFRESH_REVOKED` → `FIN` y vuelve la pantalla de login.

**E. Logout real**

Antes de pulsar **salir**, copia el refresh token de la tarjeta. Después de salir, intenta usarlo:

```bash
curl -s -X POST http://localhost:3000/api/auth/refresh -H 'content-type: application/json' -d '{"refreshToken":"<PEGA_AQUI>"}'
```

Respuesta: `401 REFRESH_REVOKED`. Compáralo con la rama 00, donde el logout no le avisaba nada al servidor.

**F. La debilidad que queda (motivación de la rama 02)**

Copia el refresh token y llama al `curl` anterior **varias veces sin hacer logout**: todas responden `200`.
Quien robe ese token tiene 7 días de acceso, y tú no tienes forma de notarlo.

Los tests `apps/api/test/01-refresh-basico.e2e-spec.ts` automatizan estos escenarios (`npm test`).

## 6. Preguntas de entrevista

1. ¿Por qué no basta con un access token de 1 minuto? ¿Qué aporta exactamente el refresh token?
2. ¿Por qué el refresh token se guarda hasheado, y por qué con SHA-256 y no con bcrypt como las contraseñas?
3. Tu SPA hace 5 requests en paralelo justo cuando vence el access token. ¿Qué puede salir mal y cómo lo evitas?

---

### Respuestas

**1.** Un access token corto, solo, obligaría a pedir la contraseña cada minuto. El refresh token separa
**frecuencia de verificación** de **frecuencia de login**: el access token es barato de validar (sin DB) pero vive
poco, y el refresh token es caro de validar (DB) pero se usa poco. Como el refresh pasa por la DB, en ese momento
se pueden aplicar revocaciones, bloqueos y permisos nuevos. El TTL del access token queda como la **ventana
máxima** en que un cambio no se refleja.

**2.** Se guarda hasheado por la misma razón que una contraseña: si se filtra la DB (un backup, una inyección
SQL), el atacante no puede usar las filas para refrescar, porque el servidor espera el token original y solo
guarda su hash. Las contraseñas necesitan un hash **lento con sal** (bcrypt/scrypt/argon2) porque tienen poca
entropía y se pueden atacar con diccionario. Un refresh token tiene 256 bits aleatorios: no hay diccionario
posible, así que un hash **rápido y determinista** alcanza, y además permite buscarlo por índice único
(`WHERE tokenHash = ?`). Con bcrypt habría que comparar contra todas las filas.

**3.** Las 5 reciben `401` y, sin coordinación, cada una lanza su propio refresh: 5 llamadas a la DB y, con
rotación (rama 02), las 4 últimas usan un token que la primera ya invalidó. El servidor lo interpreta como robo y
revoca toda la sesión. La solución es **single-flight**: el primer 401 crea la promesa de refresh, las demás
esperan esa misma promesa, y todas reintentan con el token nuevo. Además hay que limitar el reintento a uno, para
no entrar en bucle si el servidor sigue respondiendo 401.
