# Rama 02-rotacion · Refresh token rotativo + detección de reutilización

> **Objetivo de la rama:** que un refresh token robado deje de ser un pase libre de 7 días. Cada refresh token
> se puede usar **una sola vez**, y si uno ya usado reaparece, el servidor concluye que hay dos copias circulando
> y corta la sesión entera.

---

## 1. El problema que resuelve

En la rama 01 el refresh token era reutilizable: el mismo valor servía para renovar una y otra vez durante 7 días.
Si alguien lo copiaba (XSS, un log, un backup del navegador), podía generar access tokens en paralelo con el
usuario legítimo **sin que nadie lo notara**: para el servidor, ambos eran indistinguibles.

La rotación convierte ese silencio en una señal:

1. Cada `POST /auth/refresh` **consume** el token recibido y entrega uno **nuevo**.
2. El token consumido queda marcado como `ROTATED`. Solo puede volver a aparecer si alguien guardó una copia.
3. Si aparece, el servidor no sabe quién es el atacante y quién el usuario legítimo, así que **revoca toda la
   familia**: el token vigente del usuario y el del atacante dejan de servir. El usuario vuelve a iniciar sesión; el
   atacante se queda sin acceso.

Una **familia** es la cadena de tokens que nace de un login: `#1 → #2 → #3 …`. Es la unidad de "sesión".

## 2. Cómo funciona (recorrido por el código)

### Backend (NestJS)

| Archivo | Capa Nest | Qué aporta al concepto |
|---|---|---|
| `apps/api/prisma/schema.prisma` | persistencia | `RefreshToken` gana `familyId`, `replacedById` y `revokedReason` (`ROTATED`, `LOGOUT`, `REUSE_DETECTED`, `ADMIN`). |
| `apps/api/prisma/migrations/*_rotation_families` | persistencia | Migración editada a mano: las sesiones de la rama 01 pasan a ser una familia cada una, sin borrar datos. |
| `apps/api/src/auth/refresh-token.service.ts` | service | `rotate()`: detecta la reutilización, aplica el **compare-and-set** dentro de una transacción y crea el hijo. `revokeFamily()` revoca la cadena entera. |
| `apps/api/src/auth/auth.service.ts` | service | `refresh()` devuelve ahora **el par completo**: access token + refresh token nuevo. |
| `apps/api/src/admin/admin.service.ts` | service | Agrupa los tokens por familia para mostrar la cadena de rotaciones. |

Los tres puntos finos de `rotate()`:

1. **Reutilización = token con `revokedReason = 'ROTATED'`.** Un token revocado por logout o por un admin
   responde `REFRESH_REVOKED` sin más. Solo uno *rotado* implica que existe una copia.
2. **Compare-and-set.** Dos requests con el mismo token pueden leer la fila "activa" al mismo tiempo. Sin
   protección, las dos rotarían y la familia se bifurcaría en dos cadenas válidas (justo lo que permite a un
   atacante seguir dentro). Por eso el `UPDATE` es condicional: `WHERE id = ? AND revokedAt IS NULL`. Solo una de
   las dos actualiza 1 fila; la otra actualiza 0 y se trata como reutilización. El test
   `dos refresh SIMULTÁNEOS…` fuerza esa carrera: comprobé que **falla** si se quita la condición.
3. **Vencimiento heredado.** El hijo copia el `expiresAt` del padre: la sesión dura como mucho 7 días desde el
   login, por más que se rote. Sin esto, rotar indefinidamente daría una sesión eterna.

### Frontend (React)

| Archivo | Capa React | Qué aporta al concepto |
|---|---|---|
| `apps/web/src/auth/session.ts` | store | `applyRefresh()` guarda **los dos** tokens tras cada refresh. Escucha el evento `storage` para enterarse de lo que hacen otras pestañas. |
| `apps/web/src/api/client.ts` | infraestructura | Single-flight **entre pestañas** con la Web Locks API. Tras obtener el lock, si otra pestaña ya rotó, adopta su resultado en vez de refrescar. |
| `apps/web/src/components/token-lab/TheftSimulator.tsx` | componente | Roba el refresh token y lo usa como "atacante", sin tocar la sesión de la pestaña. |
| `apps/web/src/components/SessionsTable.tsx` | componente | Una fila por familia con la cadena de tokens (rotados tachados, vigente en verde) y su motivo de revocación. |

**Por qué el single-flight ahora es obligatorio.** En la rama 01 era una optimización. Con rotación, dos
refresh simultáneos con el mismo token son, para el servidor, **exactamente** lo mismo que un robo. Dentro de una
pestaña lo evita la promesa compartida (rama 01). Entre pestañas (que comparten `localStorage`) lo evita
`navigator.locks.request('jwt-lab-refresh', …)`: la segunda pestaña espera, ve que el token guardado cambió y lo
adopta.

## 3. Diagrama de secuencia

```mermaid
sequenceDiagram
    autonumber
    actor U as Usuario legítimo
    actor X as Atacante
    participant A as NestJS API
    participant DB as SQLite

    U->>A: POST /auth/login
    A->>DB: RT#1 (familia F, activo)
    A-->>U: access + RT#1
    Note over X: El atacante copia RT#1 (XSS)

    U->>A: POST /auth/refresh (RT#1)
    A->>DB: UPDATE RT#1 SET ROTATED WHERE revokedAt IS NULL → 1 fila
    A->>DB: INSERT RT#2 (familia F)
    A-->>U: access + RT#2

    X->>A: POST /auth/refresh (RT#1)
    A->>DB: RT#1 está ROTATED → ¡reutilización!
    A->>DB: revocar familia F (RT#2 → REUSE_DETECTED)
    A-->>X: 401 REFRESH_REUSED

    U->>A: POST /auth/refresh (RT#2)
    A-->>U: 401 REFRESH_REVOKED → vuelve al login
    Note over U,X: El usuario re-inicia sesión (familia nueva).<br/>El atacante no tiene nada válido.
```

Si el atacante llega **primero**, el orden se invierte pero el final es el mismo: el atacante obtiene RT#2, el
usuario intenta refrescar con RT#1 (ya rotado), salta la detección y RT#2 del atacante muere con la familia.

## 4. Trade-off: qué gana y qué cuesta

| | |
|---|---|
| ✅ **Robo del refresh token** | Deja de ser silencioso: se detecta en cuanto los dos usan su copia, y la ventana de abuso se reduce a "hasta el próximo refresh del usuario legítimo". |
| ✅ **Consultas por request normal** | Sigue siendo **0**. Todo el costo está en `/auth/refresh`. |
| ❌ **Costo de `/auth/refresh`** | Pasa de 1–2 queries a una transacción con 3 escrituras (marcar el viejo, crear el hijo, enlazarlos). |
| ❌ **Estado en servidor** | Crece: una fila por **rotación**, no por sesión. Con access de 1 min, ~60 filas por hora y usuario activo. Hace falta limpieza periódica. |
| ❌ **Falsos positivos** | Cualquier uso doble legítimo parece un robo: dos pestañas sin coordinación, un reintento de red (la respuesta con el token nuevo se perdió y el cliente reenvía el viejo), un service worker y la página a la vez. El usuario ve un logout inesperado. |
| ❌ **Complejidad en el cliente** | Hay que guardar el par completo tras cada refresh, coordinar pestañas y nunca reenviar un refresh token ya usado. |
| ❌ **No toca el access token** | Al detectar el robo, el access token que el atacante ya tenga sigue valiendo hasta su `exp` (≤ 1 min). Cortarlo al instante requiere estado consultado en cada request (ramas 03 y 05). |

### Decisiones de esta rama

| Decisión | Alternativa | Por qué |
|---|---|---|
| Revocar **toda la familia** al detectar reutilización | Revocar solo el token reutilizado | No se puede saber cuál de las dos copias es la legítima. Revocar solo una deja al atacante dentro la mitad de las veces. Es la recomendación de la guía de seguridad de OAuth 2.0 (RFC 9700) para clientes públicos. |
| **Sin periodo de gracia** | Aceptar el token anterior durante N segundos ("reuse interval", como ofrecen Auth0 u Okta) | La gracia evita falsos positivos por reintentos de red, pero abre una ventana donde un atacante rápido no se detecta, y obliga a devolver el mismo hijo (habría que guardarlo cifrado, porque aquí solo guardamos hashes). Para aprender es mejor ver la regla estricta. |
| **Compare-and-set** con `updateMany … WHERE revokedAt IS NULL` | Lock pesimista (`SELECT … FOR UPDATE`) | SQLite no tiene `FOR UPDATE`, y el CAS funciona igual en cualquier base: es una sola sentencia atómica. |
| Vencimiento **absoluto** (heredado del login) | Vencimiento **deslizante** (cada rotación suma 7 días) | Con deslizante, una sesión activa no expira nunca, y un token robado tampoco si el atacante es quien rota. Un producto real suele combinar ambos: inactividad deslizante (p. ej. 7 días) con un máximo absoluto (p. ej. 30 días). |
| Lock entre pestañas con **Web Locks API** | `BroadcastChannel`, o un "líder" elegido entre pestañas | Web Locks hace exactamente esto (exclusión mutua por origen) en una línea y está disponible en todos los navegadores actuales. Si no existe, el código cae al single-flight por pestaña. |

## 5. Escenario paso a paso en el Token Lab

Requisitos: `npm run db:reset` (hay una migración nueva) y `npm run dev`. Abre http://localhost:5173.
Para no esperar, puedes usar `ACCESS_TOKEN_TTL_SECONDS=10 npm run dev`.

**A. Ver la rotación**

1. **entrar como operador**. En la tarjeta *Refresh token*: "Rotado 0 veces".
2. Pulsa **Refrescar ahora** dos veces. El valor cambia cada vez y el contador sube a 2.
3. Pulsa **salir** (el logout revoca la familia) y entra como **admin** → **Admin → Sesiones**. La familia del
   operador muestra tres eslabones: los dos primeros tachados (rotados) y el último en amarillo (revocado por logout).

**B. El atacante llega tarde**

1. **entrar como operador** → **Simulador de robo** → **1. Robar el refresh token actual**.
2. **Refrescar ahora** (tú rotas: el token robado queda retirado).
3. **2. El atacante usa el token robado** → `401 REFRESH_REUSED` (etiqueta `ATACANTE` en el log).
4. **Refrescar ahora** → `401 REFRESH_REVOKED` → `FIN` y vuelves al login: tu sesión murió junto con la del atacante.

**C. El atacante llega primero**

1. Entra de nuevo, **1. Robar**, y **2. El atacante usa el token robado** → `200`: el atacante tiene tokens nuevos.
   *Opcional:* pulsa **3. El atacante usa SU token nuevo** varias veces: el atacante sigue rotando su propia cadena
   y **no se detecta nada**. La detección solo salta cuando el usuario legítimo vuelve a refrescar.
2. **Refrescar ahora** → `401 REFRESH_REUSED`: tú usaste un token que el atacante ya había rotado, y vuelves al login.
3. El token del atacante murió con la familia. Como la pestaña volvió al login ya no ves el simulador, pero el test
   `ROBO, el atacante llega primero` lo comprueba: su siguiente refresh recibe `401 REFRESH_REVOKED`.
4. Como admin, en **Sesiones**: las familias de B y C aparecen como **ROBO DETECTADO**, con el último eslabón en rojo.

**D. Dos pestañas no son un robo**

1. Entra como operador y abre una **segunda pestaña** en http://localhost:5173 (comparten sesión por `localStorage`).
2. Espera a que el access token expire y pulsa **GET /lab/ping** en las dos pestañas casi a la vez.
3. En una pestaña verás `REFRESH`; en la otra, `INFO Otra pestaña ya refrescó: adopto sus tokens` y su `RETRY`.
   La familia sigue `activa`.

**E. Probar desde la terminal**

Copia el refresh token de la tarjeta y úsalo dos veces:

```bash
curl -s -X POST http://localhost:3000/api/auth/refresh -H 'content-type: application/json' -d '{"refreshToken":"<PEGA_AQUI>"}'
```

La primera responde `200` con un `refreshToken` nuevo; la segunda, `401 REFRESH_REUSED`. Tu pestaña del navegador
también queda fuera en su próximo refresh. Compáralo con la rama 01, donde podías repetirlo indefinidamente.

Los tests `apps/api/test/02-rotacion.e2e-spec.ts` automatizan todos estos escenarios (`npm test`).

## 6. Preguntas de entrevista

1. Detectas que un refresh token ya rotado se volvió a usar. ¿Por qué revocar toda la familia y no solo ese token?
2. Implementas rotación y los usuarios empiezan a reportar logouts aleatorios. ¿Qué sospechas y cómo lo arreglas?
3. ¿Qué pasa si dos requests llegan al mismo tiempo con el mismo refresh token, y cómo lo resuelves en el servidor?

---

### Respuestas

**1.** Porque el servidor no puede saber cuál de los dos que tienen el token es el legítimo. Si el atacante llegó
primero, el token "vigente" de la familia es **el del atacante**; revocar solo el reutilizado castigaría al usuario
y dejaría al atacante dentro. Revocando la familia, ambos pierden acceso, el usuario vuelve a autenticarse con su
contraseña (que el atacante no tiene) y nace una familia limpia. El costo es un logout para el usuario legítimo,
que además es una señal útil: se puede notificar "detectamos un uso sospechoso de tu sesión".

**2.** Falsos positivos de reutilización: el mismo refresh token se envía dos veces sin que haya atacante. Causas
típicas: varias pestañas refrescando a la vez, refresh concurrentes dentro de la misma pestaña, reintentos
automáticos de red (la respuesta con el token nuevo se perdió y el cliente reenvía el viejo) o el cliente que
guarda el access token nuevo pero no el refresh token nuevo. Soluciones: single-flight por pestaña y lock entre
pestañas (Web Locks), guardar siempre el par completo, no reintentar `/auth/refresh` automáticamente y, si los
reintentos de red son inevitables (apps móviles), un periodo de gracia corto que devuelva el mismo resultado,
aceptando que abre una pequeña ventana para un atacante.

**3.** Ambas pueden leer la fila como activa antes de que ninguna escriba. Si las dos rotan, la familia se
bifurca en dos cadenas válidas y la detección de reutilización ya no se dispara nunca. La solución es hacer la
transición "activo → rotado" **atómica y condicional**: `UPDATE … SET revokedAt = now WHERE id = ? AND revokedAt
IS NULL` y mirar cuántas filas cambió. Solo una request obtiene 1 fila y continúa; la otra obtiene 0 y se trata
como reutilización. Es un compare-and-set: no hace falta un lock explícito, porque la base de datos ya garantiza
la atomicidad de cada sentencia. Alternativas: `SELECT … FOR UPDATE` en Postgres/MySQL, o un lock distribuido
(Redis) si el estado no vive en una base relacional.
