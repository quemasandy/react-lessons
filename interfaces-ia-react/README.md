# Panel de pstack

Una interfaz web para usar pstack, el conjunto de skills de agente de @poteto, sin saberse sus skills de memoria. Eliges una skill, escribes tu encargo y ves la respuesta llegar en vivo; después puedes volver a cada corrida, revisar la bitácora de decisiones de pstack y ver cuántos tokens gastaste. React con Vite adelante, NestJS atrás hablando con NVIDIA NIM, mandando el texto por SSE y guardando todo en SQLite.

> **Estado:** construidas las fases 1 a 3 del [plan](docs/plan.md): lanzar y ver, entender (historial y bitácora) y controlar el costo. Lo que sigue es lanzar pstack de verdad con Claude Code.

## Qué hace hoy

- **Lanzar:** lista las skills (tres de ejemplo o las reales de pstack), lanza la elegida con tu encargo, muestra la respuesta palabra por palabra y deja detenerla.
- **Historial:** cada corrida queda guardada con su encargo, la respuesta, el estado, la duración, los tokens y el costo. Se puede abrir de nuevo, seguir en vivo si todavía responde y volver a lanzar con un clic.
- **Bitácora:** lee la bitácora que deja pstack (`decisions.tsv`) en las carpetas que le indiques y marca en rojo cada decisión sin evidencia.
- **Costo:** tokens y costo de hoy frente a un tope diario, los últimos 14 días y el gasto por skill. Cada corrida tiene un tope de tokens, y hay un límite de corridas por minuto para cuidar la cuota de NVIDIA.
- Sin clave de NVIDIA, responde un proveedor de prueba, así puedes probar todo sin cuenta.

**Límite de esta versión:** envía las instrucciones de la skill y tu encargo al modelo. No ejecuta pstack con herramientas, archivos ni subagentes, así que funciona bien con skills de texto (`sharpen`, `bro`, `in-your-own-words`, `teach`) y se queda corta con las que necesitan el repositorio (`poteto-mode`, `interrogate`). Ver [ADR 0002](docs/adr/0002-primera-rebanada-lanzar-y-ver.md).

## Cómo correrlo

Necesitas Node.js 22.12 o más nuevo y npm. Abre dos terminales en la carpeta `interfaces-ia-react`.

**Terminal 1, backend:**

```bash
cd backend
npm install
cp .env.example .env
npm run start:dev
```

El backend queda en `http://127.0.0.1:3000` y crea el historial en `backend/data/panel.sqlite`. Para comprobarlo: `curl http://127.0.0.1:3000/api/health` responde `{"status":"ok"}`.

**Terminal 2, frontend:**

```bash
cd frontend
npm install
npm run dev
```

Abre `http://localhost:5173`. El menú tiene cuatro secciones:

1. **Lanzar:** elige una skill, escribe tu encargo y pulsa **Lanzar**. Al terminar, el enlace «historial» abre la corrida guardada.
2. **Historial:** todas las corridas, de la más nueva a la más vieja. Abre una para ver el encargo y la respuesta, o pulsa **Volver a lanzar**.
3. **Bitácora:** la bitácora de ejemplo, con una decisión sin evidencia marcada. Marca «Mostrar solo las decisiones sin evidencia» para filtrarlas.
4. **Costo:** lo usado hoy frente al tope, las barras de 14 días y la tabla por skill.

Para ver el tope en acción sin gastar nada, pon `DAILY_TOKEN_BUDGET=300` en `backend/.env`, reinicia el backend y lanza dos o tres corridas con el proveedor de prueba.

## Dónde va tu clave de NVIDIA

1. Crea una clave en [build.nvidia.com](https://build.nvidia.com).
2. Ábrela en `backend/.env` (el que copiaste de `.env.example`) y ponla así: `NVIDIA_API_KEY=tu-clave`.
3. Reinicia el backend. En la terminal verás `Proveedor: NVIDIA NIM (...)`.

`backend/.env` está en el `.gitignore` del repositorio, así que la clave no se sube a Git. Solo la lee el backend: nunca llega al navegador. Si quieres otro modelo, cámbialo en `NVIDIA_MODEL` (elige uno del catálogo de build.nvidia.com).

El acceso gratuito de NVIDIA es para prototipos y desarrollo, según su FAQ. Los límites de uso están en [preguntas abiertas](docs/preguntas-abiertas.md). La llamada real a NVIDIA no se pudo probar desde el entorno donde se construyó: la primera vez, lanza una skill corta y revisa que llegue el texto y los tokens.

## Ajustar el costo

Todo va en `backend/.env`. Los valores por defecto están en `backend/.env.example`.

| Variable | Por defecto | Qué controla |
|---|---|---|
| `RUN_MAX_OUTPUT_TOKENS` | `1024` | Tokens de salida por corrida. Si la respuesta llega ahí, se corta y la pantalla lo dice |
| `DAILY_TOKEN_BUDGET` | `100000` | Tokens por día. Avisa desde el 80 % y no deja lanzar al llegar. `0` es sin tope |
| `RUNS_PER_MINUTE` | `10` | Corridas que se pueden lanzar por minuto |
| `PRICE_INPUT_PER_MILLION_USD` y `PRICE_OUTPUT_PER_MILLION_USD` | `0` | Precios para estimar el costo. En 0 porque NVIDIA gratis no cobra |

## Ver las bitácoras de tus proyectos

pstack escribe su bitácora con la skill `show-me-your-work`, en `decisions.tsv` o en `.audit/<tarea>.tsv` dentro de la carpeta de trabajo. Para que el panel las lea, pon esas carpetas en `backend/.env`, separadas por comas:

```bash
PSTACK_AUDIT_DIRS=bitacoras-de-ejemplo,/ruta/a/mi-proyecto
```

El panel solo lee esos archivos; nunca escribe en tus proyectos.

## Usar las skills reales de pstack

pstack es de código abierto (licencia MIT) y vive en el repositorio público `cursor/plugins`. Desde `backend`:

```bash
bash scripts/descargar-pstack.sh
```

Descarga solo la carpeta de pstack en `backend/.pstack/`, que no se sube a Git. Después agrega a `backend/.env` la línea que imprime el script:

```bash
PSTACK_SKILLS_DIR=.pstack/pstack/skills
```

Reinicia el backend y el selector mostrará las skills de pstack. Para actualizarlas, vuelve a correr el script.

## Pruebas

```bash
cd backend && npm test && npm run test:e2e
cd frontend && npm test
```

No hay CI: las pruebas se corren en tu máquina antes de subir cambios ([ADR 0013](docs/adr/0013-pruebas-con-configuracion-propia.md)).

- **Backend (Vitest, 50 pruebas):** el lector de SSE, el proveedor de NVIDIA con respuestas simuladas según su documentación (incluidos el 429 sin exponer la clave y el corte por tope), el proveedor de prueba, el ciclo de una corrida con SQLite en memoria (guardado, cancelación, tope por corrida, tokens estimados, errores, interrumpidas), el costo y el tope diario, la bitácora, y pruebas de punta a punta por HTTP del stream, el historial paginado, la bitácora y los dos límites (429).
- **Frontend (Vitest y Testing Library, 23 pruebas):** lanzar con un `EventSource` falso (texto por partes, estados, errores, detener, tope), el aviso del tope diario, el historial con paginación, el detalle guardado y en vivo, volver a lanzar, la vista de costo y la bitácora con su filtro.

Ninguna prueba necesita clave ni red, ni toca tu `backend/.env` o tu historial.

## Estructura

```
interfaces-ia-react/
├── backend/                  API en NestJS 12
│   ├── src/config/           Variables de entorno y su validación
│   ├── src/database/         Conexión a SQLite con TypeORM
│   ├── src/runs/             Lanzar, seguir por SSE, detener e historial
│   ├── src/usage/            Costo, topes y precios
│   ├── src/audit/            Bitácora de pstack (decisions.tsv)
│   ├── src/skills/           Catálogo: lee los SKILL.md
│   ├── src/llm/              Capa de proveedor: NVIDIA NIM y el de prueba
│   ├── src/health/           GET /api/health
│   ├── src/testing/          App de prueba con SQLite en memoria
│   ├── skills-de-ejemplo/    Tres skills para probar sin pstack
│   ├── bitacoras-de-ejemplo/ Una bitácora inventada
│   ├── scripts/              descargar-pstack.sh
│   └── test/                 Pruebas de punta a punta
├── frontend/                 React 19 + Vite 8
│   └── src/
│       ├── api/              Cliente HTTP y tipos compartidos
│       ├── pages/            Lanzar, historial, detalle, bitácora y costo
│       ├── components/       SkillPicker, RunOutput, StatusBadge y UsageBanner
│       ├── hooks/            useRunStream: EventSource y estado de la corrida
│       └── lib/              Formatos de tokens, costo, fechas y estados
└── docs/
    ├── arquitectura/c4.md    Diagramas C4: contexto, contenedores, componentes y flujos
    ├── adr/                  Decisiones de arquitectura
    ├── plan.md               Plan por fases
    ├── base-tecnica.md       Endpoints, eventos SSE, historial, costo y variables
    └── preguntas-abiertas.md
```

## Documentación

- [Arquitectura C4](docs/arquitectura/c4.md): el sistema en cuatro niveles de zoom y dos flujos.
- [Decisiones (ADR)](docs/adr/README.md): por qué quedó así cada pieza, y quién lo decidió.
- [Plan por fases](docs/plan.md): lo construido y lo que sigue.
- [Base técnica](docs/base-tecnica.md): endpoints, eventos SSE, tabla del historial, costo y variables de entorno.
- [Preguntas abiertas](docs/preguntas-abiertas.md): lo que falta decidir o comprobar.

## Qué decidió Andy y qué es propuesta

| Punto | Estado |
|---|---|
| Panel para lanzar, monitorizar, entender y controlar el costo de pstack, como producto para cualquier dev | Decisión de Andy |
| Modelo de NVIDIA NIM con su API gratuita | Decisión de Andy |
| Backend en NestJS | Decisión de Andy |
| Empezar por lanzar una skill y ver la respuesta en vivo, con SSE y React + Vite | Decisión de Andy |
| Orden siguiente: entender (historial) y después costo | Decisión de Andy |
| Sin GitHub Actions, CI ni despliegue por ahora | Decisión de Andy |
| Proyecto separado del simulador de entrevistas | Decisión de Andy |
| SQLite con TypeORM, la bitácora de pstack, los topes y sus valores por defecto, React Router y TanStack Query | Propuesta ([ADR](docs/adr/README.md)) |
| Capa de proveedor cambiable, proveedor de prueba, clave solo en el backend, skills en carpeta configurable | Propuesta ([ADR](docs/adr/README.md)) |
| Detalle de las fases 4 en adelante | Propuesta ([plan](docs/plan.md)) |

## Dónde vive

Carpeta `interfaces-ia-react/` del repositorio `react-lessons`, rama `interfaces-ia-react`. Nada de esto va a `master`.
