# Rama 03-token-version · Invalidar al instante todas las sesiones de un usuario

> **Objetivo de la rama:** poder decir "todos los tokens de este usuario dejan de valer **ahora**", sin esperar a
> que expiren y sin recorrer sus sesiones una por una. Lo logramos con un número en la tabla de usuarios.

---

## 1. El problema que resuelve

Después de las ramas 01 y 02 quedan dos huecos:

1. **La ventana residual del access token.** Revocar un refresh token no afecta al access token que ya circula: un
   empleado despedido, o un atacante con un access token robado, sigue entrando hasta su `exp` (≤ 1 min aquí; 15 min
   o 1 h en muchos sistemas reales). Ninguna rama anterior consulta la DB en una request normal, así que el servidor
   no tiene cómo enterarse.
2. **"Cerrar sesión en todos los dispositivos"** obliga a encontrar y revocar cada familia de refresh tokens del
   usuario: N escrituras.

La solución es un **contador por usuario**, `tokenVersion`:

- Al emitir un token (access o refresh) se copia la `tokenVersion` actual del usuario.
- En **cada request**, el guard compara la del token con la de la DB. Si no coinciden: `401 TOKEN_VERSION_STALE`.
- "Invalidar sesiones" es un solo `UPDATE users SET tokenVersion = tokenVersion + 1`. Todo lo emitido antes, en
  cualquier dispositivo, muere en su próxima request.

## 2. Cómo funciona (recorrido por el código)

### Backend (NestJS)

| Archivo | Capa Nest | Qué aporta al concepto |
|---|---|---|
| `apps/api/prisma/schema.prisma` | persistencia | `User.tokenVersion` y `RefreshToken.tokenVersion` (la versión con la que nació la familia). |
| `apps/api/src/auth/access-token.guard.ts` | guard | **La consulta nueva:** tras verificar la firma, lee `user.tokenVersion` y la compara con el claim. |
| `apps/api/src/auth/auth.service.ts` | service | Incluye `tokenVersion` en el JWT. `logoutEverywhere()` hace `{ increment: 1 }`. |
| `apps/api/src/auth/refresh-token.service.ts` | service | `rotate()` rechaza la familia si su versión quedó vieja, y la marca `TOKEN_VERSION` en ese momento. |
| `apps/api/src/auth/auth.controller.ts` | controller | `POST /auth/logout-all`: "cerrar sesión en todos mis dispositivos". |
| `apps/api/src/admin/admin.controller.ts` | controller | `POST /admin/users/:id/invalidate-sessions`: lo mismo, hecho por un admin sobre otro usuario. |

Tres detalles que vale la pena mirar:

1. **Revocación perezosa.** Incrementar la versión **no toca** la tabla de refresh tokens. Las filas siguen con
   `revokedAt = null` hasta que alguien intenta usarlas; ahí `rotate()` detecta la diferencia, marca la familia
   como `TOKEN_VERSION` y responde `401`. El panel de admin calcula el estado al vuelo y muestra esas familias como
   *invalidada, aún sin usar*. Una sola escritura sirve para N dispositivos.
2. **La versión solo crece.** Si volviera a un valor anterior, los tokens emitidos con ese valor revivirían. Por eso
   el seed **no** resetea `tokenVersion` (hay un comentario en `prisma/seed.ts`). `increment` es atómico en la DB:
   dos clics simultáneos suman 2, no se pisan.
3. **El rol sigue saliendo del token.** El guard solo compara un entero. Si ya hay una consulta por request,
   ¿por qué no leer también el rol? Ver la pregunta 2 de entrevista.

### Frontend (React)

| Archivo | Capa React | Qué aporta al concepto |
|---|---|---|
| `apps/web/src/api/client.ts` | infraestructura | `TOKEN_VERSION_STALE` **no** dispara un refresh: el servidor ya dijo que la sesión terminó, y el refresh fallaría igual. Va directo al login. |
| `apps/web/src/App.tsx` | componente | Botón **salir de todos lados** (`POST /auth/logout-all`). |
| `apps/web/src/components/AdminPanel.tsx` | componente | Columna `tokenVersion` y botón **invalidar sesiones**. |
| `apps/web/src/components/token-lab/Probes.tsx` | componente | `/auth/me` compara también la versión del token con la de la DB. |

## 3. Diagrama de secuencia

```mermaid
sequenceDiagram
    autonumber
    participant L as Laptop (operador)
    participant P as Teléfono (operador)
    actor Adm as Admin
    participant A as NestJS API
    participant DB as SQLite

    L->>A: POST /auth/login
    A->>DB: leer user (tokenVersion = 0)
    A-->>L: access { tokenVersion: 0 } + RT (familia F1, v0)
    P->>A: POST /auth/login
    A-->>P: access { tokenVersion: 0 } + RT (familia F2, v0)

    Adm->>A: POST /admin/users/2/invalidate-sessions
    A->>DB: UPDATE users SET tokenVersion = 1 WHERE id = 2
    Note over DB: Una escritura. F1 y F2 no se tocan.

    L->>A: GET /lab/ping (access v0, aún no expira)
    A->>DB: SELECT tokenVersion FROM users WHERE id = 2 → 1
    A-->>L: 401 TOKEN_VERSION_STALE (0 ≠ 1)
    Note over L: El front no intenta refrescar: va al login

    P->>A: POST /auth/refresh (RT de F2)
    A->>DB: RT v0, usuario v1 → marcar F2 como TOKEN_VERSION
    A-->>P: 401 REFRESH_REVOKED
```

## 4. Trade-off: qué gana y qué cuesta

| | |
|---|---|
| ✅ **Latencia de revocación** | **Inmediata**, para access y refresh tokens, sin esperar a `exp`. |
| ✅ **Costo de invalidar** | **1 escritura**, sin importar cuántos dispositivos tenga el usuario. |
| ✅ **Estado extra** | Mínimo: un entero por usuario. |
| ❌ **Consultas por request** | Pasa de **0 a 1** (un `SELECT` por clave primaria). Es la primera rama donde el JWT deja de ser stateless. |
| ❌ **Granularidad** | Todo o nada por usuario: no puedes cerrar **solo** el teléfono. Para eso está revocar una familia (rama 02) o un `jti` concreto (rama 05). |
| ❌ **Alcance** | Un usuario a la vez. Invalidar a todos los usuarios requiere N escrituras → rama 04. |
| ❌ **Disponibilidad** | Si la DB no responde, el guard no puede validar. Hay que decidir entre *fail-closed* (rechazar todo: más seguro) y *fail-open* (aceptar: más disponible). Aquí falla cerrado: la excepción de Prisma corta la request. |

### ¿Y la caché?

Lo habitual en producción es no ir a la DB en cada request, sino cachear `userId → tokenVersion`:

| Opción | Latencia de revocación | Costo |
|---|---|---|
| Sin caché (esta rama) | 0 | 1 query por request |
| Caché en memoria con TTL de N s | ≤ N s | Casi 0; cada instancia tiene su copia |
| Redis compartido | 0 si el bump escribe en Redis | Un salto de red por request, pero barato |
| Caché local + invalidación por pub/sub | ~0 | Más piezas móviles |

Con una caché de 30 s, por ejemplo, el TTL de la caché pasa a ser la nueva "ventana residual". Es el mismo trade-off
de la rama 01, pero con una ventana mucho más corta que el TTL del token y sin tocar a los clientes.

### Decisiones de esta rama

| Decisión | Alternativa | Por qué |
|---|---|---|
| La versión también va en el **refresh token** | Al invalidar, revocar las familias una por una (`UPDATE … WHERE userId = ?`) | Un único mecanismo cubre los dos tipos de token con una sola escritura. La revocación perezosa es suficiente porque un refresh token solo importa cuando alguien lo usa. |
| `TOKEN_VERSION_STALE` = fin de sesión en el front | Tratarlo como refrescable | Aquí la versión significa "invalidar sesiones": refrescar fallaría con `REFRESH_REVOKED` igual. Ver la variante "versión de permisos" en la pregunta 2. |
| El guard compara solo la versión; el rol sigue en el token | Leer el rol de la DB en cada request | Mantiene la autorización basada en claims (rama 01) y deja la consulta en "un entero por clave primaria", que es lo más fácil de cachear. |
| Sin caché | Caché en memoria o Redis | Para ver el efecto sin ruido. La tabla de arriba resume las opciones. |
| Claim llamado `tokenVersion` | Un nombre corto (`tv`, `ver`) | Claridad para aprender. En producción se suelen abreviar los claims para achicar el token, que viaja en cada request. |

## 5. Escenario paso a paso en el Token Lab

Requisitos: `npm run db:reset` (hay una migración nueva) y `npm run dev`. Abre http://localhost:5173.
**No** hace falta acortar el TTL: el punto es ver que el corte llega **antes** de que el token expire.

**A. El admin invalida al operador**

1. Abre una ventana de incógnito y **entra como operador**. En la tabla de *Claims* verás `tokenVersion`.
2. En la ventana normal, **entra como admin** → **Admin**. La columna `tokenVersion` del operador muestra su valor actual.
3. Pulsa **invalidar sesiones** en la fila del operador. El aviso indica, por ejemplo, `0 → 1`.
4. En incógnito, con la cuenta regresiva aún lejos de cero, pulsa **GET /lab/ping**:
   `401 TOKEN_VERSION_STALE` → `FIN` → pantalla de login. **No** aparece un `REFRESH` en el log.
5. Como admin, **Sesiones** → **recargar**: la familia del operador aparece como *invalidada, aún sin usar*.
   La fila no se tocó: solo se calculó que su versión es vieja.

Compáralo con la rama 01/02: allí, revocar la sesión dejaba al operador dentro hasta que su access token expiraba.

**B. Salir de todos lados**

1. Entra como operador en **dos** ventanas de incógnito separadas (cada una es un "dispositivo" con su propio
   `localStorage`). Cierra primero cualquier incógnito abierto, para no compartir sesión.
2. En una, pulsa **salir de todos lados** (arriba a la derecha).
3. En la otra, **GET /lab/ping** → `401 TOKEN_VERSION_STALE` → login.

**C. Ver el contador**

1. Entra como operador y pulsa **GET /auth/me (token vs DB)**: ambas versiones coinciden.
2. Desde otra ventana, como admin, invalida al operador.
3. Vuelve a pulsar **GET /auth/me** en la ventana del operador: responde `401 TOKEN_VERSION_STALE` y ya no ves la
   comparación. El guard corta la request antes de que llegue al controller: ahí es **donde** se aplica la regla.

**D. Desde la terminal**

Copia el access token de la tarjeta *Access token* e invalídate con `logout-all`:

```bash
curl -s -X POST http://localhost:3000/api/auth/logout-all -H "Authorization: Bearer <PEGA_AQUI>"
```

Vuelve a llamar con el mismo token:

```bash
curl -s http://localhost:3000/api/lab/ping -H "Authorization: Bearer <PEGA_AQUI>"
```

Responde `401 TOKEN_VERSION_STALE`, aunque la firma es válida y el token no expiró.

Los tests `apps/api/test/03-token-version.e2e-spec.ts` automatizan estos escenarios (`npm test`). Comprobé que dos de
ellos fallan si se desactiva la comparación en el guard.

## 6. Preguntas de entrevista

1. Producto te pide "cerrar sesión en todos los dispositivos" en una API con JWT. ¿Cómo lo implementas y qué cuesta?
2. Si con `tokenVersion` ya consultas la DB en cada request, ¿no da lo mismo leer directamente el rol y olvidarse de los claims?
3. El chequeo de `tokenVersion` tiene que aguantar 20.000 requests por segundo. ¿Qué cambias?

---

### Respuestas

**1.** Un contador `tokenVersion` en el usuario, copiado en cada token emitido (access y refresh). El guard lo
compara con la DB en cada request y el endpoint de refresh hace lo mismo. "Cerrar sesión en todos lados" es
incrementar el contador: una escritura atómica, sin importar cuántos dispositivos haya, y efecto inmediato. Lo que
cuesta: una lectura por request (el JWT deja de ser 100 % stateless), una dependencia de la DB o de la caché en el
camino crítico, y granularidad gruesa: no sirve para cerrar un solo dispositivo. Para eso se revoca una sesión
puntual (familia de refresh tokens) o se usa una denylist por `jti`.

**2.** Se puede, y algunos sistemas lo hacen: si se va a la DB igual, leer el rol da permisos siempre frescos. Pero
hay razones para no hacerlo: (a) un entero por clave primaria se cachea fácil y su invalidación es trivial,
mientras que cachear el perfil completo (rol, permisos, grupos) obliga a invalidar la caché ante cualquier cambio
de permisos; (b) los claims siguen siendo útiles para servicios que no tienen acceso a la DB de usuarios; (c) se
separan dos preguntas distintas: "¿esta sesión sigue viva?" (versión) y "¿qué puede hacer?" (claims, frescos en ≤ 1
min). Una variante útil es tener **dos** contadores: `sessionVersion` (al cambiar, logout) y `permissionsVersion` (al
cambiar, el cliente refresca y recibe los claims nuevos sin perder la sesión).

**3.** Sacar la lectura de la DB del camino crítico. Opciones: Redis con `userId → tokenVersion` (el endpoint que
incrementa escribe en la DB y en Redis); una caché en memoria con TTL corto, aceptando ese TTL como ventana de
revocación; o una caché local con invalidación por pub/sub cuando cambia la versión. Hay que decidir explícitamente
qué pasa si la caché no responde (*fail-closed* frente a *fail-open*) y medir: muchas veces una lectura por clave
primaria en una réplica cercana ya es suficientemente barata. Otra alternativa es no consultar en cada request
sino solo en las operaciones sensibles, como pagos o cambios de contraseña, aceptando la ventana del TTL en el resto.
