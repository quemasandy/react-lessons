# 09 · Patrones para separar responsabilidades

Un patrón es una solución que puedes reconocer en situaciones parecidas. Su valor depende de qué decisiones permite cambiar de forma independiente. Empieza por funciones y composición. Añade mecanismos avanzados cuando puedas mostrar un problema que resuelven.

## Mirar una ficha desde cuatro ángulos

1. **Composición**. En `Boundary`, `Card.Title` y `Card` comparten un vocabulario público. El consumidor decide la estructura con JSX. Esta versión agrupa componentes como propiedades estáticas. Cuando los hijos deban negociar selección o foco pueden compartir un contexto privado. Para solo un título basta una prop.
2. **Espera**. `OriginNote` se obtiene con `lazy` fuera del componente. La primera apertura puede suspender y mostrar el fallback más cercano. La segunda reutiliza el módulo. Un fetch ordinario iniciado en `useEffect` no activa por sí solo `Suspense`.
3. **Recuperación**. `Catch` implementa `getDerivedStateFromError`. Si un descendiente lanza durante render, la tarjeta ocupa su espacio con un mensaje y el resto sigue interactivo. La clave cambia para reconstruir el límite al recuperar. Una excepción en un manejador o promesa necesita tratamiento en la operación, como se hace en el checkout.
4. **Ubicación visual**. El indicador de ficha se inserta bajo `document.body` mediante `createPortal`. Conserva contexto y propagación a través del árbol React. El DOM físico determina reglas CSS y recorte. Un portal solo cambia el destino de los nodos.

## Llevarlo a la tienda

El editor de inventario usa el diálogo de Base UI adaptado desde shadcn/ui. Necesita título accesible, foco inicial, cierre por Escape y devolución del foco. Un simple portal con un div flotante dejaría estos comportamientos pendientes. Para acciones visibles y no bloqueantes considera una sección integrada en la página.

**Lectura.** [`features/learning/Boundary.tsx`](../web/src/features/learning/Boundary.tsx), [`features/learning/OriginNote.tsx`](../web/src/features/learning/OriginNote.tsx), [`components/ui/dialog.tsx`](../web/src/components/ui/dialog.tsx), [Suspense](https://react.dev/reference/react/Suspense) y [portales](https://react.dev/reference/react-dom/createPortal).

**Entrevista.** ¿Dónde colocarías un límite si solo falla un gráfico? Piensa qué parte del panel sigue siendo útil. **Ejercicio.** Encierra el gráfico en un límite, provoca un error local y demuestra que el formulario de producto sigue abriéndose con teclado.
