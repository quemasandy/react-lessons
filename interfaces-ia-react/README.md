# Panel de pstack

Una interfaz web para usar pstack, el conjunto de skills de agente de @poteto, sin saberse sus skills de memoria. Eliges una skill, escribes tu encargo y ves la respuesta llegar en vivo: React con Vite adelante, NestJS atrás hablando con NVIDIA NIM y mandando el texto por SSE.

> **Estado:** rebanada 1 construida (lanzar una skill y ver la respuesta en vivo). Lo que sigue está en el [plan por fases](docs/plan.md): el historial de cada corrida y después el costo.

## Qué hace hoy

- Lista las skills de una carpeta: tres de ejemplo que vienen en el repo, o las reales de pstack.
- Lanza la skill elegida con tu encargo y muestra la respuesta palabra por palabra.
- Deja detener una corrida a mitad de camino.
- Al terminar, muestra la duración y los tokens que usó.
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

El backend queda en `http://127.0.0.1:3000`. Para comprobarlo: `curl http://127.0.0.1:3000/api/health` responde `{"status":"ok"}`.

**Terminal 2, frontend:**

```bash
cd frontend
npm install
npm run dev
```

Abre `http://localhost:5173`, elige una skill, escribe tu encargo y pulsa **Lanzar**.

## Dónde va tu clave de NVIDIA

1. Crea una clave en [build.nvidia.com](https://build.nvidia.com).
2. Ábrela en `backend/.env` (el que copiaste de `.env.example`) y ponla así: `NVIDIA_API_KEY=tu-clave`.
3. Reinicia el backend. En la terminal verás `Proveedor: NVIDIA NIM (...)`.

`backend/.env` está en el `.gitignore` del repositorio, así que la clave no se sube a Git. Solo la lee el backend: nunca llega al navegador. Si quieres otro modelo, cámbialo en `NVIDIA_MODEL` (elige uno del catálogo de build.nvidia.com).

El acceso gratuito de NVIDIA es para prototipos y desarrollo, según su FAQ. Los límites de uso están en [preguntas abiertas](docs/preguntas-abiertas.md).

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

- **Backend (Vitest):** el lector de SSE con líneas y caracteres partidos, el proveedor de NVIDIA con respuestas simuladas según su documentación (incluido el error 429 sin exponer la clave), el ciclo de una corrida (eventos en orden, cliente que se conecta tarde, cancelación y errores) y una prueba de punta a punta que lanza una skill y lee el stream SSE por HTTP.
- **Frontend (Vitest y Testing Library):** la vista completa con un `EventSource` falso: el texto aparece por partes, el estado cambia, se muestran los errores, Detener llama al backend y se avisa cuando responde el proveedor de prueba.

Ninguna prueba necesita clave ni red.

## Estructura

```
interfaces-ia-react/
├── backend/                 API en NestJS 12
│   ├── src/config/          Variables de entorno y su validación
│   ├── src/skills/          Catálogo: lee los SKILL.md
│   ├── src/llm/             Capa de proveedor: NVIDIA NIM y el de prueba
│   ├── src/runs/            Lanzar, seguir por SSE y detener corridas
│   ├── src/health/          GET /api/health
│   ├── skills-de-ejemplo/   Tres skills para probar sin pstack
│   ├── scripts/             descargar-pstack.sh
│   └── test/                Prueba de punta a punta
├── frontend/                React 19 + Vite 8
│   └── src/
│       ├── api/             Cliente HTTP y tipos compartidos
│       ├── hooks/           useRunStream: EventSource y estado de la corrida
│       └── components/      SkillPicker y RunOutput
└── docs/
    ├── arquitectura/c4.md   Diagramas C4: contexto, contenedores, componentes y flujo
    ├── adr/                 Decisiones de arquitectura
    ├── plan.md              Plan por fases
    ├── base-tecnica.md      Detalle técnico de la API y el streaming
    └── preguntas-abiertas.md
```

## Documentación

- [Arquitectura C4](docs/arquitectura/c4.md): el sistema en cuatro niveles de zoom.
- [Decisiones (ADR)](docs/adr/README.md): por qué quedó así cada pieza, y quién lo decidió.
- [Plan por fases](docs/plan.md): de lanzar y ver a entender, costo y pstack de verdad.
- [Base técnica](docs/base-tecnica.md): endpoints, eventos SSE y variables de entorno.
- [Preguntas abiertas](docs/preguntas-abiertas.md): lo que falta decidir o comprobar.

## Qué decidió Andy y qué es propuesta

| Punto | Estado |
|---|---|
| Panel para lanzar, monitorizar, entender y controlar el costo de pstack, como producto para cualquier dev | Decisión de Andy |
| Modelo de NVIDIA NIM con su API gratuita | Decisión de Andy |
| Backend en NestJS | Decisión de Andy |
| Empezar por lanzar una skill y ver la respuesta en vivo, con SSE y React + Vite | Decisión de Andy |
| Orden siguiente: entender (historial) y después costo | Decisión de Andy |
| Proyecto separado del simulador de entrevistas | Decisión de Andy |
| Capa de proveedor cambiable, proveedor de prueba, clave solo en el backend, skills en carpeta configurable | Propuesta ([ADR](docs/adr/README.md)) |
| Detalle de las fases 2 en adelante | Propuesta ([plan](docs/plan.md)) |

## Dónde vive

Carpeta `interfaces-ia-react/` del repositorio `react-lessons`, rama `interfaces-ia-react`. Nada de esto va a `master`.
