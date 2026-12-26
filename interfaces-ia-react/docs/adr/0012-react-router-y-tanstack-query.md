# 0012 · React Router y TanStack Query en el frontend

- **Estado:** aceptada; reemplaza la parte de [0008](0008-frontend-react-vite-sin-libreria-de-estado.md) que dejaba fuera estas librerías
- **Fecha:** 2026-12-26
- **Quién decidió:** propuesta; 0008 ya anticipaba este cambio al llegar el historial

## Contexto

Con el historial, la bitácora y el costo, el panel pasó de una pantalla a cinco, y casi todo lo que muestra son datos del servidor que se cachean y se vuelven a pedir cuando cambian.

## Decisión

- **React Router 8** en modo librería (`BrowserRouter`, `Routes`, `Route`, `NavLink`, `useParams`, `useNavigate`). Rutas: `/` lanzar, `/historial`, `/historial/:id`, `/bitacora` y `/costo`.
- **TanStack Query 5** para todo lo que se pide al backend: catálogo, historial, detalle, costo y bitácoras. Las claves (`['runs', …]`, `['usage']`) permiten que, al terminar una corrida, la pantalla de lanzar invalide el historial y el costo y se actualicen solos.
- El historial usa `placeholderData: keepPreviousData`, así al cambiar de página se sigue viendo la anterior mientras llega la nueva.
- La corrida en vivo sigue en `useRunStream` con `useReducer`: un stream SSE no es una consulta que se cachea.
- «Volver a lanzar» navega a `/` con la skill y el encargo en el `state` de la navegación.
- En las pruebas, `MemoryRouter` y un `QueryClient` nuevo por prueba, sin reintentos.

## Consecuencias

- `refetchOnWindowFocus` está apagado: en un panel local no hace falta pedir todo otra vez al volver a la ventana.
- Los tipos siguen copiados en `frontend/src/api/types.ts`. Con más pantallas, una carpeta de tipos compartidos empieza a valer la pena; queda como pregunta abierta.
