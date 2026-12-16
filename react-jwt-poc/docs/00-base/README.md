# Rama 00-base · Un solo access token de 24 h

> **Objetivo de la rama:** ver con tus propios ojos el problema que motiva todas las ramas siguientes.
> Un JWT es una "foto" del usuario en el momento del login, y el servidor confía en esa foto hasta que expira.

---

## 1. El problema

En el login, el servidor firma un token con `{ sub, email, role }` y una expiración de **24 horas**.
A partir de ese momento, en cada request:

- el servidor **verifica la firma** (nadie alteró el token) y **`exp`** (no venció),
- **no consulta la base de datos** para saber si el usuario sigue siendo quien dice el token.

Consecuencia: si un admin te quita el rol `ADMIN` en la DB, **tu token sigue diciendo `ADMIN` durante 24 h**
y el servidor te sigue dejando pasar. Lo mismo vale para un usuario bloqueado, un token robado o un "logout":
nada de eso invalida un token que ya está circulando.

## 2. Cómo funciona (recorrido por el código)

### Backend (NestJS)

Ciclo de vida de una request en Nest, en orden:

```
Middleware → Guards → Interceptors → Pipes → Controller → Service
```

| Archivo | Capa Nest | Qué aporta al concepto |
|---|---|---|
| `apps/api/src/auth/auth.service.ts` | service | `login()`: verifica la contraseña y firma el JWT con el rol **de ese momento**. |
| `apps/api/src/auth/auth.module.ts` | module | Registra `JwtModule` con `expiresIn: 24h` y fija el algoritmo `HS256`. |
| `apps/api/src/auth/access-token.guard.ts` | guard | Lee `Authorization: Bearer`, llama a `verifyAsync` (firma + `exp`) y deja los claims en `request.user`. **No toca la DB.** |
| `apps/api/src/auth/roles.guard.ts` | guard | Compara `@Roles([...])` contra `request.user.role`, que **salió del token**. |
| `apps/api/src/auth/auth.controller.ts` | controller | `GET /auth/me` devuelve lado a lado el rol del token y el de la DB (`inSync`). |
| `apps/api/src/admin/*` | module/controller/service | `PATCH /admin/users/:id/role`: cambia el rol **solo en la DB**. |
| `apps/api/src/lab/lab.controller.ts` | controller | Endpoints sonda: `/lab/ping` (cualquiera) y `/lab/admin-report` (solo ADMIN). |

### Frontend (React)

| Archivo | Capa React | Qué aporta al concepto |
|---|---|---|
| `apps/web/src/auth/session.ts` | store | Guarda el token en `localStorage` (riesgo XSS, se corrige en la rama 06). |
| `apps/web/src/api/client.ts` | infraestructura | Adjunta `Bearer` a cada request y registra cada respuesta en el log. Sin refresh: si el token expira, toca volver a hacer login. |
| `apps/web/src/lib/jwt.ts` | utilidad | **Decodifica** el JWT para mostrarlo. No lo verifica: el front no tiene el secreto. |
| `apps/web/src/components/token-lab/*` | componentes | Token Lab: inspector, claims, cuenta regresiva, sondas y log. |

## 3. Diagrama de secuencia

```mermaid
sequenceDiagram
    autonumber
    actor U as Usuario (admin)
    participant W as React (Token Lab)
    participant A as NestJS API
    participant DB as SQLite

    U->>W: Login admin@lab.dev
    W->>A: POST /api/auth/login
    A->>DB: findUnique(email)
    DB-->>A: { id: 1, role: ADMIN }
    A-->>W: accessToken { sub:1, role:ADMIN, exp: +24h }
    Note over W: Token guardado en localStorage

    W->>A: GET /lab/admin-report (Bearer token)
    Note over A: AccessTokenGuard: firma ✔ exp ✔<br/>RolesGuard: token.role = ADMIN ✔
    A-->>W: 200 Reporte confidencial

    U->>W: Panel admin: degradarse a OPERATOR
    W->>A: PATCH /admin/users/1/role { role: OPERATOR }
    A->>DB: update role = OPERATOR
    A-->>W: 200

    W->>A: GET /lab/admin-report (MISMO token)
    Note over A: Nadie consulta la DB.<br/>token.role sigue siendo ADMIN
    A-->>W: 200 Reporte confidencial ⚠️
```

## 4. Trade-off: qué gana y qué cuesta

| | |
|---|---|
| ✅ **Consultas a DB por request** | **0.** Toda la información está en el token. |
| ✅ **Estado en servidor** | **Ninguno.** Cualquier instancia con el secreto puede validar: escala horizontalmente sin sesión compartida. |
| ✅ **Complejidad** | Mínima: un endpoint de login y un guard. |
| ❌ **Revocación** | **Imposible** antes de `exp`. Un token robado vale hasta 24 h. |
| ❌ **Permisos frescos** | Un cambio de rol tarda hasta 24 h en aplicarse (o hasta que el usuario vuelva a hacer login). |
| ❌ **Logout** | Cosmético: solo borra el token del navegador. Una copia sigue funcionando. |

La tensión de fondo: **cuanto más largo el TTL, menos logins, pero peor revocación**.
La rama 01 rompe esa tensión separando el token en dos: uno corto para las requests y uno largo para renovar.

## 5. Escenario paso a paso en el Token Lab

Requisitos: `npm run setup` (una vez) y `npm run dev`. Abre http://localhost:5173.

1. Pulsa **entrar como admin**. En **Expiración** verás `23h 59m…`.
2. En **Sondas**, pulsa **GET /lab/admin-report** → `200` en el log.
3. Pulsa **GET /auth/me (token vs DB)** → recuadro verde: ambos dicen `ADMIN`.
4. Ve a la pestaña **Admin** y, en la fila de `admin@lab.dev`, pulsa **→ OPERATOR**.
5. Vuelve a **Token Lab** y pulsa **GET /auth/me** → recuadro rojo: token `ADMIN`, DB `OPERATOR`.
6. Pulsa **GET /lab/admin-report** → **sigue dando `200`**. Ese es el bug de diseño.
7. Pulsa **salir** y vuelve a **entrar como admin** (ahora eres OPERATOR en la DB). El nuevo token dice `OPERATOR`
   y `/lab/admin-report` responde `403 INSUFFICIENT_ROLE`.

**Variante "logout no revoca":** antes de pulsar *salir*, copia el token de la tarjeta *Access token* y, después
de salir, úsalo desde la terminal:

```bash
curl -s http://localhost:3000/api/lab/ping -H "Authorization: Bearer <PEGA_AQUI_EL_TOKEN>"
```

Responde `200`: el servidor no se enteró del logout.

**Variante "cambio directo en la DB":** en vez del panel de admin, edita el campo `role` en Prisma Studio:

```bash
npm run db:studio
```

Para volver a los roles originales:

```bash
npm run db:seed -w api
```

El test e2e `apps/api/test/00-base.e2e-spec.ts` automatiza este mismo escenario (`npm test`).

## 6. Preguntas de entrevista

1. Cambiaste el rol de un usuario en la base de datos, pero su API sigue autorizándolo con el rol anterior. ¿Por qué pasa y qué opciones tienes?
2. ¿Un JWT está cifrado? ¿Qué pasa si guardas el número de tarjeta o el hash de la contraseña en el payload?
3. En una app con JWT stateless, ¿qué hace realmente el botón "cerrar sesión"?

---

### Respuestas

**1.** Porque el JWT es *self-contained*: el servidor valida firma y `exp` sin consultar la DB, así que autoriza
con los claims congelados en el momento de la firma. Opciones, de menor a mayor costo: (a) TTL corto + refresh
token que relee permisos de la DB al renovar (rama 01); (b) una versión por usuario (`tokenVersion`) que se
compara en cada request (rama 03); (c) una denylist por `jti` (rama 05); (d) no meter permisos en el token
y leerlos de DB/cache en cada request. Todas cambian "0 consultas" por "revocación más rápida".

**2.** No. Un JWT firmado (JWS) solo está codificado en base64url: cualquiera que lo tenga puede leer el payload
(prueba pegarlo en el Token Lab o en cualquier decodificador). La firma garantiza **integridad**, no
**confidencialidad**. Datos sensibles no van en el payload; si hiciera falta ocultarlos existe JWE (JWT cifrado),
aunque casi siempre la mejor respuesta es no incluirlos.

**3.** Solo borra el token del lado del cliente. El servidor no guarda sesiones, así que cualquier copia del token
(en otra pestaña, en un log, robada por XSS) sigue valiendo hasta `exp`. Para que el logout sea real hace falta
estado en el servidor: revocar el refresh token (rama 01/02), incrementar `tokenVersion` (rama 03) o agregar el
`jti` del access token a una denylist (rama 05).
