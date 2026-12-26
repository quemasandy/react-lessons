# 0008 · Frontend en React + Vite, sin librería de estado todavía

- **Estado:** reemplazada en parte por [0012](0012-react-router-y-tanstack-query.md): con el historial entraron React Router y TanStack Query
- **Fecha:** 2026-12-26
- **Quién decidió:** propuesta, aprobada por Andy junto con la rebanada

## Decisión

- React 19 con Vite 8 y TypeScript, creado con la plantilla `react-ts`.
- El estado de una corrida vive en el hook `useRunStream`, con `useReducer`: todas las transiciones (conectando, respondiendo, terminada, detenida, falló) están en una sola función que se puede probar sola.
- El catálogo se carga con `fetch` dentro de un `useEffect` que se cancela al desmontar.
- No se usa TanStack Query ni una librería de estado todavía. Con una sola pantalla no hacen falta, y así se ven primero las piezas básicas de React.
- Las pruebas usan Vitest, Testing Library y un `EventSource` falso que deja a la prueba decidir qué eventos llegan y cuándo.

## Consecuencias

- Cuando llegue el historial de corridas (varias pantallas y datos del servidor que se cachean), entra TanStack Query y React Router, con su propio ADR.
- Los tipos de los eventos están copiados en `frontend/src/api/types.ts`. Si se repiten más tipos, conviene una carpeta compartida.
