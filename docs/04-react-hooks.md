# 04 · Elegir un hook por la operación que falta

Los hooks permiten que una función participe en el ciclo de React. React asocia cada llamada con su posición. Mantén los hooks ordinarios en el nivel superior de un componente o hook personalizado, antes de retornos que puedan omitirlos. Comparte lógica con funciones que empiecen por `use` cuando necesiten hooks. Un cálculo puro como `quote` puede seguir siendo una función normal.

## Mapa práctico

| Necesidad | Elección y límite | Ejemplo |
| --- | --- | --- |
| Recordar una decisión | `useState` para un valor local. Un cálculo reproducible se deriva | `Gallery` |
| Expresar transiciones relacionadas | `useReducer` centraliza las acciones válidas. Un booleano aislado apenas se beneficia | `Reducer` |
| Leer un proveedor | `useContext` usa el ancestro más cercano. El valor propagado puede actualizar muchos consumidores | `useTheme` |
| Guardar una referencia | `useRef` persiste sin requerir render. Un contador visible necesita estado | `Timer` |
| Enlazar etiquetas | `useId` genera identidad para el DOM. Las filas usan IDs de datos | `Owners` |
| Sincronizar un recurso | `useEffect` instala y limpia una conexión. Un clic ya tiene su handler | `Timer` |
| Observar geometría | `useLayoutEffect` se ejecuta antes del pintado y puede bloquearlo. Prefiere CSS si basta | `Timer` |
| Leer valores actuales durante el efecto | `useEffectEvent` permite que el tick observe la velocidad sin reinstalar el intervalo. Evita ocultar dependencias reactivas | `Timer` |
| Leer un sistema externo | `useSyncExternalStore` combina suscripción y snapshot estable. Devolver un objeto nuevo en cada lectura puede iniciar un bucle | `useOnline` y `Simulator` |
| Reusar un resultado costoso | `useMemo` mantiene un resultado mientras coinciden dependencias. La corrección debe sobrevivir al descarte de la caché | `Manual` en Concurrent |
| Estabilizar una función | `useCallback` ayuda cuando un consumidor compara referencias. No hace más rápida la función | `pick` |
| Reducir prioridad | `useTransition` marca una actualización que puede esperar. Mantén urgente el texto editado | `Concurrent` |
| Posponer una vista | `useDeferredValue` deja que la lista señale un valor anterior. No limita peticiones HTTP | `Concurrent` |
| Gestionar una acción | `useActionState` relaciona resultado anterior, acción y estado pendiente. Para cachés remotas compartidas considera Query | `Actions` |
| Anticipar un resultado | `useOptimistic` proyecta el cambio durante la acción. El valor confirmado sigue siendo la referencia | `Actions` |

## Prueba de ciclo de vida

Monta el reloj de `/learning?lesson=Effects`, cambia a velocidad cinco y desmonta. El intervalo debe detenerse. Al montar de nuevo empieza desde cero. La velocidad solo interviene cuando ocurre un tick. Si cambiases el intervalo real entre ticks, esa duración sí sería una dependencia del efecto. Una conexión mal limpiada puede dejar dos relojes en desarrollo.

Lee [`features/learning/Effects.tsx`](../web/src/features/learning/Effects.tsx), [`features/learning/Concurrent.tsx`](../web/src/features/learning/Concurrent.tsx), [`features/learning/Actions.tsx`](../web/src/features/learning/Actions.tsx) y [`hooks/theme.ts`](../web/src/hooks/theme.ts). El [índice](15-react-concept-index.md) enlaza cada API a su documentación.

**Entrevista.** ¿Comparten estado dos llamadas al mismo hook personalizado? Cada llamada tiene identidad propia, aunque ambas pueden leer la misma fuente externa. **Ejercicio.** Extrae `useBrewTimer` y monta dos relojes. Cambia la velocidad de uno y demuestra que el otro continúa a velocidad normal.
