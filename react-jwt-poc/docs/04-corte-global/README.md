# Rama 04-corte-global · Invalidar los tokens de TODOS los usuarios a la vez

> **Objetivo de la rama:** poder decir "todo token emitido antes de esta fecha deja de valer", para todos los
> usuarios, con una sola escritura y sin consultar la DB en cada request. El caso típico: *"deployamos un fix,
> todos deben refrescar"*.

---

## 1. El problema que resuelve

La rama 03 invalida a **un** usuario con un `UPDATE`. Pero hay situaciones que afectan a todos:

- **Un fix en la emisión de tokens.** Por ejemplo, un bug metía un claim de más (`role: ADMIN` a quien no
  correspondía) o firmaba con un `exp` demasiado largo. Corriges el código, despliegas… y los tokens viejos siguen
  circulando con el error hasta que expiren.
- **Un incidente.** Se filtró un log con tokens, o se sospecha de una sesión comprometida que no sabes ubicar.
  Quieres que **nadie** entre con lo que tenía antes.

Con `tokenVersion` serían N escrituras (una por usuario) y seguiría haciendo falta una consulta por request. Hay algo
más simple: **todo JWT ya trae la fecha en que se firmó**, el claim `iat`. Basta con guardar **una** fecha de corte y
rechazar lo que sea anterior.

Y hay dos intensidades:

| Corte | Qué muere | Qué ve el usuario |
|---|---|---|
| **Suave** — *todos deben refrescar* | Los access tokens con `iat` anterior al corte | Nada: el front recibe `401`, refresca con su refresh token y reintenta. Los tokens nuevos ya salen del código corregido. |
| **Duro** — *todos deben volver a iniciar sesión* | Además, los refresh tokens creados antes del corte | La pantalla de login. Es lo que se usa en un incidente, cuando el refresh token también es sospechoso. |

## 2. Cómo funciona (recorrido por el código)

### Backend (NestJS)

| Archivo | Capa Nest | Qué aporta al concepto |
|---|---|---|
| `apps/api/prisma/schema.prisma` | persistencia | `GlobalSetting`: **una** fila con `accessTokensValidAfter` (corte suave) y `sessionsValidAfter` (corte duro). |
| `apps/api/src/auth/global-cutoff.service.ts` | service | **El corazón de la rama.** Carga el corte al arrancar (`onModuleInit`), lo deja en memoria y expone dos preguntas: ¿este `iat` es anterior al corte? ¿esta sesión es anterior al corte? |
| `apps/api/src/auth/access-token.guard.ts` | guard | Tras verificar la firma, compara `payload.iat` con el corte en memoria → `401 TOKEN_ISSUED_BEFORE_CUTOFF`. Va **antes** de la consulta de `tokenVersion` porque es gratis. |
| `apps/api/src/auth/refresh-token.service.ts` | service | `rotate()` rechaza el refresh token si se creó antes del corte duro y marca su familia `GLOBAL_CUTOFF`. |
| `apps/api/src/admin/admin.controller.ts` | controller | `GET` y `POST /admin/global-cutoff` con `{ mode: 'REFRESH' \| 'LOGIN' }` (validado con Zod). |
| `apps/api/src/config.ts` | configuración | `TOKENS_VALID_AFTER`: un corte fijado **al desplegar**, por variable de entorno. Se combina con el de la DB (gana el más reciente). |

Cuatro detalles que vale la pena mirar:

1. **Cero consultas por request.** El corte se lee de la DB al arrancar y después de cada cambio. En cada request
   el guard compara dos números en memoria. Es la gran diferencia con la rama 03, y también su punto débil: cada
   instancia de la API tiene **su** copia (ver trade-offs y la pregunta 2).
2. **La trampa de los segundos.** `iat` tiene precisión de **segundos**; `new Date()` tiene milisegundos. Si el corte
   fuera `12:00:00.700`, un token emitido a las `12:00:00.900` (después del corte) tendría `iat = 12:00:00`, menor
   que el corte: el servidor lo rechazaría, el cliente refrescaría, el token nuevo saldría con el mismo `iat`…
   **un bucle de refresh para todos los usuarios.** Por eso el corte de access tokens se **trunca al segundo**. El
   precio: lo emitido en ese mismo segundo, justo antes del corte, sobrevive (≤ 1 s de "fuga"). Un test lo cubre:
   si se guarda el corte con milisegundos, falla. El corte de sesiones compara contra `createdAt`, que sí tiene
   milisegundos, así que no se trunca.
3. **El corte solo avanza.** `cut()` guarda `max(corte actual, ahora)`. Retrocederlo revivía tokens que ya se dieron
   por muertos; por eso no hay botón "quitar corte" (para limpiarlo en desarrollo: `npm run db:reset`). El seed no
   lo toca.
4. **Revocación perezosa, otra vez.** El corte duro no escribe en la tabla de refresh tokens, igual que en la rama 03.
   Basta con mirar la fecha del eslabón actual de la familia: si nació antes del corte, la sesión ya existía en ese
   momento. Al primer intento de uso, la familia queda marcada `GLOBAL_CUTOFF`. El panel de admin muestra antes
   las familias como *anterior al corte, aún sin usar*.

Y un detalle defensivo: un token **sin** `iat` se trata como `iat = 0`. Si existe un corte, se rechaza (*fail
closed*).

### Frontend (React)

| Archivo | Capa React | Qué aporta al concepto |
|---|---|---|
| `apps/web/src/api/client.ts` | infraestructura | `TOKEN_ISSUED_BEFORE_CUTOFF` se suma a los códigos **refrescables**: el token es viejo, pero la sesión puede seguir viva. Si el corte fue duro, el refresh devuelve `REFRESH_REVOKED` y se termina en el login. |
| `apps/web/src/components/GlobalCutoffCard.tsx` | componente | Botones **Todos deben refrescar** y **Todos deben volver a iniciar sesión**, y las dos fechas actuales. |
| `apps/web/src/components/token-lab/Probes.tsx` | componente | `/auth/me` muestra el `iat` del token al lado del corte vigente. |
| `apps/web/src/components/SessionsTable.tsx` | componente | Estados *corte global* y *anterior al corte, aún sin usar*. |

Fíjate en la diferencia con la rama 03: allí `TOKEN_VERSION_STALE` iba **directo** al login. Aquí el `401` significa
"tu token es de antes del fix", no "tu sesión terminó", así que vale la pena intentar refrescar.

## 3. Diagrama de secuencia

```mermaid
sequenceDiagram
    autonumber
    participant O as Front (operador)
    actor Adm as Admin
    participant A as NestJS API
    participant M as Corte en memoria
    participant DB as SQLite

    Note over A,DB: Al arrancar: SELECT GlobalSetting → memoria
    O->>A: GET /lab/ping (access iat = 12:00:00)
    A->>M: ¿12:00:00 < corte? (no hay corte)
    A-->>O: 200

    Adm->>A: POST /admin/global-cutoff { mode: REFRESH }
    A->>DB: UPSERT GlobalSetting SET accessTokensValidAfter = 12:00:05
    A->>M: recargar → corte = 12:00:05
    Note over DB: Una escritura para TODOS los usuarios

    O->>A: GET /lab/ping (access iat = 12:00:00)
    A->>M: ¿12:00:00 < 12:00:05? sí
    Note over A,M: Sin consulta a la DB
    A-->>O: 401 TOKEN_ISSUED_BEFORE_CUTOFF
    O->>A: POST /auth/refresh (refresh token)
    A->>DB: rotar (la sesión no está cortada: corte suave)
    A-->>O: 200 access nuevo (iat = 12:00:06) + refresh nuevo
    O->>A: GET /lab/ping (reintento, iat = 12:00:06)
    A-->>O: 200

    Note over O,DB: Con mode = LOGIN (corte duro), el paso del refresh sería:
    O->>A: POST /auth/refresh (refresh creado antes del corte)
    A->>DB: marcar familia GLOBAL_CUTOFF
    A-->>O: 401 REFRESH_REVOKED → pantalla de login
```

## 4. Trade-off: qué gana y qué cuesta

| | |
|---|---|
| ✅ **Consultas por request** | **0**: el corte está en memoria. Es más barato que la rama 03. |
| ✅ **Estado extra** | **Una fila** global, sin importar cuántos usuarios haya. |
| ✅ **Costo de invalidar** | 1 escritura para todos. Y el corte suave no molesta a nadie. |
| ✅ **Latencia de revocación** | Inmediata… **en la instancia que recibió el cambio** (ver la fila siguiente). |
| ❌ **Varias instancias** | Cada proceso tiene su copia en memoria. Con 12 instancias detrás de un balanceador, el botón solo actualiza **una**: las otras 11 siguen aceptando los tokens viejos hasta que se reinicien. Hace falta propagar (pub/sub, releer cada N segundos o leer de Redis). |
| ❌ **Granularidad** | Todo o nada. No sirve para un usuario (rama 03) ni para un token (rama 05). |
| ❌ **Precisión** | Al segundo (≤ 1 s de fuga), y depende de los relojes: si la instancia que firma tiene el reloj atrasado respecto a la que fija el corte, sus tokens nuevos nacen "antes" del corte y entran en bucle. Hay que tener NTP y, si hace falta, un margen. |
| ❌ **Avalancha** | Tras un corte, todos los clientes activos refrescan (o hacen login) en los minutos siguientes. Como cada uno lo hace en su próxima request, la carga se reparte sola, pero en un sistema grande conviene vigilar `/auth/refresh` y el login. |

### Corte por panel o por despliegue

| | `POST /admin/global-cutoff` | `TOKENS_VALID_AFTER` al desplegar |
|---|---|---|
| Quién lo dispara | Un admin, en caliente | El pipeline de despliegue |
| Dónde vive | DB + memoria | Configuración de la instancia |
| Propagación | Solo la instancia que lo recibe (sin pub/sub) | Cada instancia nueva al arrancar |
| Cuidado con | Instancias que no se enteran | **Rolling deploy:** mientras conviven instancias viejas y nuevas, las viejas siguen emitiendo tokens con el bug, y con `iat` **posterior** al corte. El corte debe ser el momento en que **termina** el despliegue, no en que empieza. |

### Decisiones de esta rama

| Decisión | Alternativa | Por qué |
|---|---|---|
| Comparar `iat` contra una fecha | Rotar la clave de firma (todo token viejo deja de verificar) | La clave también corta a todos y no necesita estado, pero obliga a gestionar secretos en un incidente y el cliente recibe `TOKEN_INVALID` (firma rota), que no es refrescable. El corte por fecha es explícito, auditable y se dispara desde un panel. Ver la pregunta 3. |
| Corte en memoria | Leer `GlobalSetting` en cada request | Es un valor global que cambia casi nunca: el caso ideal para cachear. El costo (propagación entre instancias) queda documentado. |
| Dos cortes (suave y duro) | Uno solo | Son dos decisiones de negocio distintas: "regenera tus tokens" frente a "no confío en ninguna sesión". |
| Corte de access truncado al segundo | Guardarlo con milisegundos | Evita el bucle de refresh (detalle 2). |
| El duro compara `createdAt` del eslabón actual | Recorrer la familia hasta el primer token | Un eslabón posterior al corte solo puede venir de una rotación posterior, y esa rotación ya habría sido rechazada. Basta con uno. |
| El corte suave es refrescable en el front | Ir al login como en la rama 03 | El código dice "tu token es viejo", no "tu sesión murió". Si el refresh falla, se termina igual en el login. |

## 5. Escenario paso a paso en el Token Lab

Requisitos: `npm run db:reset` (hay una migración nueva) y `npm run dev`. Abre http://localhost:5173.
No hace falta acortar el TTL.

**A. "Deployamos un fix, todos deben refrescar"**

1. Abre una ventana de incógnito y **entra como operador**. Pulsa **limpiar** en el log.
2. En la ventana normal, **entra como admin** → **Admin** → tarjeta **Corte global**: las dos fechas dicen *sin corte*.
3. Pulsa **Todos deben refrescar** y acepta. Aparece la fecha en *Access tokens válidos desde*. Mira el log del
   admin: su propia request siguiente recibe `401 TOKEN_ISSUED_BEFORE_CUTOFF` → `REFRESH` → `RETRY 200`. El admin
   también estaba debajo del corte.
4. En incógnito, con la cuenta regresiva aún lejos de cero, pulsa **GET /lab/ping**. El log muestra:
   `401 TOKEN_ISSUED_BEFORE_CUTOFF` → `INFO token anterior al corte global` → `200 REFRESH` → `200 RETRY`.
   El usuario no vio nada.
5. Pulsa **GET /auth/me (token vs DB)**: el `iat` del token nuevo es igual o posterior al corte.

**B. "Incidente: todos fuera"**

1. Repite el paso 1 de A (operador en incógnito, admin en la normal).
2. Como admin, pulsa **Todos deben volver a iniciar sesión**. El admin termina en el login: el corte también lo
   alcanzó a él.
3. En incógnito, **GET /lab/ping**: `401 TOKEN_ISSUED_BEFORE_CUTOFF` → `REFRESH 401 REFRESH_REVOKED` → `FIN` → login.
4. Vuelve a entrar como admin → **Admin** → **Sesiones**: las familias que ya se intentaron usar dicen *corte global*;
   las demás, *anterior al corte, aún sin usar*. Solo tu login nuevo está *activa*.

**C. El corte al desplegar**

1. Con la app corriendo, entra como operador.
2. En la terminal, detén `npm run dev` (Ctrl+C) y vuelve a arrancar con un corte en el momento actual:

   ```bash
   TOKENS_VALID_AFTER=$(date -u +%Y-%m-%dT%H:%M:%SZ) npm run dev
   ```

3. En el navegador, sin recargar, pulsa **GET /lab/ping**: `401 TOKEN_ISSUED_BEFORE_CUTOFF` → `REFRESH` → `RETRY`.
   Es el escenario "deployamos un fix": nadie tocó el panel.

**D. Desde la terminal: una instancia que no se entera**

Esto muestra el problema de las varias instancias. Con `npm run dev` corriendo (puerto 3000), compila y arranca una
segunda instancia en el puerto 3100 que comparte la misma DB:

```bash
npm run build -w api
```

```bash
PORT=3100 npm run start:prod -w api
```

Copia tu access token de la tarjeta *Access token*. Como admin, pulsa **Todos deben refrescar** (la request va al
puerto 3000 a través del proxy de Vite). Ahora llama a la otra instancia:

```bash
curl -s http://localhost:3100/api/lab/ping -H "Authorization: Bearer <PEGA_AQUI>"
```

Responde **200**: la instancia del puerto 3100 cargó el corte al arrancar y nadie le avisó del nuevo. Contra el
puerto 3000 el mismo token devuelve `401`. Si reinicias la del 3100, también lo rechaza.

Los tests `apps/api/test/04-corte-global.e2e-spec.ts` automatizan los escenarios (`npm test`). Comprobé que fallan
si se desactiva el chequeo del guard, si se desactiva el de `rotate()` o si el corte se guarda con milisegundos.

## 6. Preguntas de entrevista

1. Descubres que, durante una semana, tu API emitió JWT con permisos de más. Ya desplegaste el fix. ¿Cómo te
   aseguras de que nadie siga usando un token viejo, sin obligar a todos a volver a escribir su contraseña?
2. Implementas el corte global en memoria, como en esta rama. En producción hay 12 instancias detrás de un
   balanceador. ¿Qué falla y cómo lo arreglas?
3. ¿Por qué no rotar la clave de firma del JWT? También invalida todos los tokens de golpe y no necesita guardar nada.

---

### Respuestas

**1.** Un corte global por fecha de emisión: se guarda "tokens válidos desde T", con T = el momento en que el fix
quedó desplegado en **todas** las instancias, y el guard rechaza todo token con `iat < T` con un código que el
cliente sabe refrescar. Como el bug estaba en el access token y no en la sesión, los refresh tokens siguen valiendo:
el cliente pide uno nuevo, que ya sale del código corregido, y el usuario no nota nada. Detalles a cuidar: comparar
al segundo (precisión de `iat`) para no provocar un bucle de refresh, que el corte solo avance, y que durante un
rolling deploy las instancias viejas siguen emitiendo tokens con el bug y con `iat` posterior a un corte puesto al
inicio. Si el problema también afecta a las sesiones (por ejemplo, se filtraron refresh tokens), se hace el corte
duro: se rechazan además los refresh tokens creados antes de T y todos vuelven al login.

**2.** Cada instancia tiene su copia del corte en memoria, cargada al arrancar. El `POST` lo recibe una sola: esa
actualiza su memoria y la DB, pero las otras 11 siguen aceptando los tokens viejos hasta reiniciarse. El token de un
usuario funciona o no según a qué instancia lo mande el balanceador. Soluciones, de más simple a más inmediata:
(a) que cada instancia relea la fila cada N segundos (la ventana de revocación pasa a ser N, y el costo es una
consulta cada N segundos por instancia, no por request); (b) guardar el corte en Redis y leerlo en cada request (un
salto de red barato); (c) pub/sub (Redis, SNS/SQS, el bus que ya tengas): el endpoint publica "corte cambiado" y cada
instancia recarga. En los tres casos conviene que el cambio se haga **también** en la DB, para que una instancia que
arranca después lo cargue. Y vigilar los relojes: el `iat` lo pone la instancia que firma y el corte otra; con NTP y
un margen de un par de segundos se evitan los bucles.

**3.** Rotar la clave funciona y no necesita estado: todo token firmado con la clave anterior deja de verificar.
Pero: (a) es una operación con secretos, que hay que distribuir a todas las instancias **a la vez** (si no, unas
firman con la nueva y otras rechazan lo que firman las demás); (b) el cliente recibe un "firma inválida", que en
general significa "token manipulado" y no se refresca, así que hay que agregar lógica para distinguirlo; (c) no
permite elegir: corta los access tokens, pero los refresh tokens opacos de la DB no se ven afectados, y si se firman
como JWT, mueren todos. Con `kid` en el header y un JWKS con la clave vieja y la nueva conviviendo, la rotación es lo
correcto para **renovar claves** periódicamente o cuando la clave se filtró (ahí el corte por fecha no sirve: un
atacante con la clave puede firmar tokens con el `iat` que quiera). Para "invalidar lo emitido antes de X", el corte
por `iat` es más simple, se aplica desde un panel y se puede auditar.
