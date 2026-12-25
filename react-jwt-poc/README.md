# JWT Lab · access tokens, refresh tokens y revocación con NestJS + React

Proyecto **educativo**. Cada rama de git agrega una técnica sobre la anterior y trae su propia lección en
`docs/<rama>/README.md`, con diagrama de secuencia, trade-offs, un escenario para el **Token Lab** y preguntas
de entrevista.

> 📍 **Estás en la rama `07-push-refresh`, la última del curso.** Lección: [`docs/07-push-refresh/README.md`](docs/07-push-refresh/README.md)
>
> Lecciones anteriores: [`00-base`](docs/00-base/README.md) · [`01-refresh-basico`](docs/01-refresh-basico/README.md) · [`02-rotacion`](docs/02-rotacion/README.md) · [`03-token-version`](docs/03-token-version/README.md) · [`04-corte-global`](docs/04-corte-global/README.md) · [`05-denylist-jti`](docs/05-denylist-jti/README.md) · [`06-cookies-httponly`](docs/06-cookies-httponly/README.md)

> 🔀 **En react-lessons**, este proyecto vive en la carpeta `react-jwt-poc/` de la rama `react-jwt-poc` (viene de
> [quemasandy/jwt-poc](https://github.com/quemasandy/jwt-poc)). Aquí cada lección es un commit en vez de una rama;
> para ver una lección anterior, usa su commit (`git switch --detach 492cf04`) y entra en esta carpeta:
>
> | Lección | Commit |
> |---|---|
> | `00-base` | `23468ce` |
> | `01-refresh-basico` | `492cf04` |
> | `02-rotacion` | `d6471ba` |
> | `03-token-version` | `c02dfc9` |
> | `04-corte-global` | `f85acbf` |
> | `05-denylist-jti` | `a55761d` |
> | `06-cookies-httponly` | `d756ad6` |
> | `07-push-refresh` | `43424be` |
>
> Los comandos de este README se corren dentro de `react-jwt-poc/`.

---

## Arranque rápido

Requisitos: Node **22.12+** (ver `.nvmrc`). No hace falta Docker ni ningún servicio: la DB es un archivo SQLite.

```bash
npm ci
```

```bash
npm run db:reset
```

```bash
npm run dev
```

> Al cambiar de rama, vuelve a correr `npm run db:reset`: cada rama puede traer migraciones nuevas.

- Frontend (Token Lab): http://localhost:5173
- API: http://localhost:3000/api (el front la usa vía el proxy de Vite)

Usuarios del seed:

| Rol | Email | Contraseña |
|---|---|---|
| ADMIN | `admin@lab.dev` | `admin123` |
| OPERATOR | `operador@lab.dev` | `operador123` |

Otros comandos útiles:

| Comando | Qué hace |
|---|---|
| `npm test` | Tests e2e de la API (usan `test.db`, no tocan tu `dev.db`). |
| `npm run db:studio` | Abre Prisma Studio para editar la DB a mano. |
| `npm run db:seed -w api` | Restaura los 2 usuarios y sus roles originales sin borrar nada más. |
| `npm run build` | Compila API y front. |
| `ACCESS_TOKEN_TTL_SECONDS=10 npm run dev` | Arranca con un access token de 10 s para no esperar en los experimentos (desde la rama 01). |
| `TOKENS_VALID_AFTER=2026-12-21T12:00:00Z npm run dev` | Arranca con un corte global: rechaza los access tokens emitidos antes de esa fecha (desde la rama 04). |
| `DENYLIST_PURGE_SECONDS=10 npm run dev` | Limpia la denylist de `jti` vencidos cada 10 s en vez de cada 60 (desde la rama 05). |
| `node docs/06-cookies-httponly/serve-csrf-demo.mjs` | Sirve en el puerto 8080 un "sitio atacante" para probar CSRF (rama 06). |

---

## Mapa del monorepo

```
apps/
  api/                      NestJS 12 (ESM) + Prisma 7 + SQLite
    prisma/                 schema.prisma, migraciones, seed.ts
    src/
      main.ts               bootstrap
      app.module.ts         módulo raíz
      config.ts             secretos y duraciones (TTL)
      auth/                 login, refresh, guards hechos a mano, decoradores
      admin/                panel de admin (cambiar roles, sesiones…)
      lab/                  endpoints "sonda" para el Token Lab
      events/               canal Server-Sent Events "refresca ahora" (rama 07)
      prisma/               PrismaService
    test/                   tests e2e (Vitest + supertest)
  web/                      React 19 + Vite 8 + TypeScript
    src/
      api/                  cliente HTTP, endpoints tipados, log de requests
      auth/                 dónde vive el token (store de sesión)
      components/           LoginForm, AdminPanel, token-lab/*
      hooks/                useSession, useNow
      lib/                  decodificador JWT, store, formatos
docs/<rama>/README.md       una lección por rama
```

Glosario rápido para quien viene de Express/Node:

| Nest | Equivalente mental |
|---|---|
| **Module** | Una "caja" que agrupa controllers y providers y declara qué exporta. |
| **Controller** | El router de Express: mapea rutas HTTP a métodos. |
| **Service / Provider** | Clase con la lógica; Nest la instancia y la **inyecta** por constructor. |
| **Guard** | Middleware que responde sí/no: "¿esta request puede seguir?". Ideal para auth. |
| **Guard global** (`APP_GUARD`) | Un guard que corre en **todas** las rutas, antes que los de cada controller. La rama 06 lo usa para CSRF. |
| **Middleware** (`app.use`) | Exactamente el de Express. Corre antes que los guards. La rama 06 usa `cookie-parser`. |
| **Módulo global** (`@Global()`) | Sus providers se inyectan en cualquier módulo sin importarlo. Lo son `PrismaModule` y, desde la 07, `ServerEventsModule`. |
| **Observable** (RxJS) + `@Sse()` | Un stream de valores en el tiempo. Con `@Sse()`, cada valor emitido es un evento que viaja al navegador (rama 07). |
| **Pipe** | Valida/transforma parámetros (`@Body`, `@Param`) antes del controller. |
| **Lifecycle hook** (`onModuleInit`, `onModuleDestroy`) | Código que corre al arrancar (antes de aceptar requests) y al apagar. La rama 04 lo usa para cargar el corte global en memoria; la 05, para arrancar y detener la limpieza de la denylist. |

| React | Equivalente mental |
|---|---|
| **Componente** | Función que recibe props y devuelve UI. Se re-ejecuta cuando cambia su estado. |
| **Hook** (`useX`) | Función que "engancha" estado o efectos al ciclo de vida de un componente. |
| **Store** | Estado global fuera de React; los componentes se suscriben con `useSyncExternalStore`. |

---

## Ruta del curso y tabla comparativa

| Rama | Técnica | Qué resuelve | Tiempo hasta que un cambio/revocación aplica | Estado en servidor | Costo por request | Complejidad | Estado |
|---|---|---|---|---|---|---|---|
| `00-base` | 1 access token de 24 h | Nada: **muestra el problema** | Hasta 24 h | Ninguno | Verificar firma (0 DB) | Mínima | ✅ |
| `01-refresh-basico` | Access 1 min + refresh token hasheado en DB | Permisos frescos al renovar; logout real del refresh | ≤ 1 min (TTL del access) | 1 fila por sesión | 0 DB (1 consulta solo en `/refresh`) | Baja | ✅ |
| `02-rotacion` | Refresh rotativo + detección de reutilización | Robo de refresh token | ≤ 1 min | Familia de tokens por sesión | 0 DB (`/refresh`: 1 lectura + transacción de 3 escrituras) | Media | ✅ |
| `03-token-version` | `tokenVersion` en el usuario y en el JWT | "Cerrar sesión en todos lados" para **un** usuario | Inmediato | 1 entero por usuario | 1 lectura por request (cacheable) | Media | ✅ |
| `04-corte-global` | Rechazar todo token con `iat` < fecha de corte | Invalidar a **todos** (incidente, deploy) | Inmediato (por instancia: hay que propagar el cambio) | 1 fila global | 0 DB: compara un número en memoria | Baja | ✅ |
| `05-denylist-jti` | `jti` revocados guardados hasta su `exp` | Revocar **un token** concreto; logout que mata también el access token | Inmediato | Lista acotada por TTL | 1 lookup por request, en paralelo con el de 03 (Redis en producción) | Media | ✅ |
| `06-cookies-httponly` | Tokens en cookies `httpOnly` + `Set-Cookie` + CSRF double-submit | Robo (exfiltración) de tokens por XSS | — (ortogonal) | Igual que la rama previa | Igual + comparar el header CSRF | Media | ✅ |
| `07-push-refresh` | Server-Sent Events: "refresca ahora" | Latencia entre el cambio y que el cliente lo vea (UI al día) | ~100 ms para clientes conectados (no es garantía: la dan las filas anteriores) | Conexiones abiertas (+ un bus con varias instancias) | Igual + una conexión larga por pestaña | Alta | ✅ |

Idea central: **cada fila cambia "0 consultas y 0 estado" por "revocación más rápida o más precisa"**.
En producción se combinan: access corto + refresh rotativo + cookies `httpOnly` es la base, y `tokenVersion`,
el corte global y la denylist se agregan según qué tan rápido necesites revocar. El push (07) no revoca nada: hace
que la UI se entere antes de lo que la seguridad ya decidió.

---

## Ver qué cambió entre ramas

Diff completo entre ramas consecutivas (sin el lockfile, que es ruido):

```bash
git diff 00-base 01-refresh-basico -- . ':(exclude)package-lock.json'
```

```bash
git diff 01-refresh-basico 02-rotacion -- . ':(exclude)package-lock.json'
```

```bash
git diff 02-rotacion 03-token-version -- . ':(exclude)package-lock.json'
```

```bash
git diff 03-token-version 04-corte-global -- . ':(exclude)package-lock.json'
```

```bash
git diff 04-corte-global 05-denylist-jti -- . ':(exclude)package-lock.json'
```

```bash
git diff 05-denylist-jti 06-cookies-httponly -- . ':(exclude)package-lock.json'
```

```bash
git diff 06-cookies-httponly 07-push-refresh -- . ':(exclude)package-lock.json'
```

Solo la lista de archivos tocados (útil antes de leer el diff):

```bash
git diff --stat 00-base 01-refresh-basico
```

Solo el backend o solo el frontend:

```bash
git diff 00-base 01-refresh-basico -- apps/api/src
```

```bash
git diff 00-base 01-refresh-basico -- apps/web/src
```

Cualquier par no consecutivo funciona igual, por ejemplo para ver todo lo que suma la revocación:

```bash
git diff 02-rotacion 05-denylist-jti -- apps/api/src
```

---

## Decisiones de diseño (y alternativas descartadas)

| Decisión | Alternativas | Por qué esta |
|---|---|---|
| Firmar/verificar con `@nestjs/jwt` | `jose`, HMAC escrito a mano | El guard y la lógica de autorización están escritos a mano, que es lo que interesa ver; reimplementar HMAC no enseña nada sobre revocación y es fácil equivocarse. |
| Guards declarados con `@UseGuards` en cada controller | Guard global (`APP_GUARD`) + decorador `@Public()` | Para aprender es mejor **ver** qué protege cada ruta. En producción prefiere el guard global: si olvidas un decorador, la ruta queda cerrada, no abierta. |
| Validación con Zod vía `@Body({ schema })` (nativo de Nest 12) | `class-validator` + DTOs con decoradores | Menos "magia" de decoradores y tipos inferidos con `z.infer`. `class-validator` sigue funcionando si lo prefieres. |
| Contraseñas con `scrypt` de `node:crypto` | `bcrypt`, `argon2` | Cero dependencias nativas extra. `argon2id` es la recomendación actual de OWASP en producción. |
| Proxy de Vite (`/api` → `:3000`) | CORS en Nest | Mismo origen para el navegador: sin CORS y, en la rama 06, cookies sin configuración extra. |
| Store mínimo con `useSyncExternalStore` | Context, Redux, Zustand | El cliente HTTP vive **fuera** de React y necesita leer el token y escribir en el log. Son 30 líneas que puedes leer enteras. |
| Pestañas con `useState`, sin router | React Router | Una sola pantalla con dos vistas: un router sería ruido. |
| `role` como `String` en Prisma | `enum` | Se edita a mano en Prisma Studio sin fricción; la validación la hace Zod. |
| Token en `localStorage` en las ramas 00–05 | Cookie desde el principio | A propósito: así el Token Lab puede leerlo y mostrarlo, y la rama 06 explica qué se gana al moverlo. Desde la 06, los clientes nativos (y los tests) siguen pudiendo pedir los tokens en el body. |
| npm workspaces | pnpm, Turborepo, Nx | Viene con Node. Para 2 apps no hace falta más. |

---

## Notas de versiones (verificadas el 16-dic-2026)

| Paquete | Versión | Qué cambia respecto a tutoriales viejos |
|---|---|---|
| NestJS | **12.7.2** | **Solo ESM**: imports relativos terminan en `.js` y se usa `import.meta.dirname` en vez de `__dirname`. Los tests usan **Vitest** (`vi.fn()`, no `jest.fn()`), el linter es **oxlint** y TypeScript 6. Validación nativa con Standard Schema (Zod). |
| Prisma | **7.10.1** (fijada) | Requiere `prisma.config.ts` y un **driver adapter** (`@prisma/adapter-better-sqlite3`); el cliente se genera en `src/generated/prisma`. Ojo: en npm, `prisma@latest` apunta hoy a `8.0.0-rc`, por eso la versión está fijada. |
| React / Vite / TS (web) | 19.3 / 8.4 / 7.0 | Plantilla oficial de `create-vite`. |

Cosas del entorno que conviene saber:

- La plantilla de `nest new` trae `@nestjs/observe` (telemetría hacia un servicio externo). Se quitó: no aporta al curso.
- Nest 12 ofrece `@nestjs/authentication` como paquete oficial de login. No se usa porque el objetivo es escribir los guards a mano.
- `npm install` **sin lockfile** puede fallar en npm 10.9 con `Cannot read properties of null (reading 'edgesOut')` (bug de npm).
  Con el `package-lock.json` del repo funciona; si te pasa al agregar dependencias, usa `npx npm@11 install`.
- `prisma migrate reset` (usado en `npm run db:reset`) pide confirmación explícita si detecta que lo ejecuta un agente de IA.
  Ejecutado por ti en tu terminal funciona normal.
