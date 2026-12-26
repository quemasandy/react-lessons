# Interfaz de IA para pstack

Una interfaz web propia para usar, implementar y monitorizar pstack, el conjunto de skills de agente de @poteto. El frontend está en React y un backend en NestJS habla con un modelo de NVIDIA NIM y le devuelve la respuesta al navegador en streaming.

> Estado: solo documentación. Todavía no hay código. El [plan por fases](docs/plan.md) propone qué construir y en qué orden.

## Para qué sirve

- **Para Andy:** tener todo el control de pstack desde una pantalla propia, en lugar de depender solo del editor.
- **Para aprender full stack:** practicar React con una interfaz de IA real (chat con streaming, paneles de agente) y NestJS construyendo la API que la alimenta.

## Qué está decidido y qué es propuesta

| Punto | Estado |
|---|---|
| El tema es pstack: usarlo, implementarlo y monitorizarlo desde la interfaz | Decisión de Andy |
| El modelo viene de la API gratuita de NVIDIA NIM (build.nvidia.com) | Decisión de Andy |
| El backend se hace en NestJS | Decisión de Andy |
| El frontend se hace con React + Vite + TypeScript | Propuesta |
| El streaming llega al navegador por SSE (Server-Sent Events) | Propuesta |
| El proveedor del modelo queda detrás de una capa pequeña que se puede cambiar | Propuesta |
| La clave de NVIDIA vive solo en el backend, nunca en el navegador ni en Git | Propuesta, alineada con las reglas de `AGENTS.md` |
| Qué hace el panel: lanzar, monitorizar, entender y controlar el costo de las corridas, como producto para cualquier dev que use pstack | Decisión de Andy |
| El orden de construcción y el alcance de cada fase | Propuesta, en el [plan](docs/plan.md) |

## Arquitectura en una imagen

```
Navegador (React + Vite)
   │  POST /api/chat          ← el usuario envía un mensaje
   │  GET  /api/chat/stream   ← recibe los tokens por SSE
   ▼
Backend (NestJS)
   ├─ ChatModule      → recibe la petición y abre el stream SSE
   ├─ LlmModule       → interfaz LlmProvider (capa cambiable)
   │    └─ NvidiaNimProvider → integrate.api.nvidia.com/v1/chat/completions
   └─ ConfigModule    → lee NVIDIA_API_KEY del entorno
   ▼
NVIDIA NIM (API alojada, plan gratuito para prototipos)
```

## Documentos

- [Plan por fases](docs/plan.md): de un panel de solo lectura a lanzar, seguir en vivo y comparar, con riesgos y preguntas que bloquean cada fase.
- [Base técnica](docs/base-tecnica.md): frontend, módulos de NestJS, streaming SSE, capa de proveedor y seguridad de la clave.
- [Preguntas abiertas](docs/preguntas-abiertas.md): lo que falta decidir o comprobar, incluidos los límites del plan gratuito de NVIDIA.

## Dónde vive

- Carpeta: `interfaces-ia-react/` de este repositorio.
- Rama: `interfaces-ia-react`. Nada de esto va a `master`.
