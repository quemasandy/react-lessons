# 10 · Medir antes de memorizar

El tiempo de una interacción combina red, ejecución de JavaScript, trabajo de React y pintura del navegador. Optimizar un componente tiene sentido cuando el coste se puede atribuir a su render. La carga de un módulo grande y una lista que bloquea la escritura requieren soluciones diferentes.

## Qué automatiza el compilador

En [vite.config.ts](../web/vite.config.ts), `reactCompilerPreset()` configura el plugin oficial de Babel para Vite. El compilador puede reutilizar trabajo cuando las entradas analizadas se mantienen. Necesita que los componentes sean puros. Un efecto redundante, un objeto mutado o una clave de caché errónea siguen siendo problemas de diseño.

El ejemplo `Manual` indica `'use no memo'` para aislar la implementación explícita. `useMemo` evita repetir el filtrado si coinciden término y orden. `useCallback` conserva el callback que leen las filas envueltas en `memo`. `Compiled` expresa el cálculo directamente. La memoria de estas optimizaciones es prescindible para la corrección.

## Protocolo para comparar

1. En desarrollo abre `/learning?lesson=Concurrent`. Usa la pestaña Components de [React DevTools](https://react.dev/learn/react-developer-tools) para identificar componentes optimizados y revisar props.
2. Inicia Profiler, escribe «Loja», invierte el orden y selecciona una fila por columna. Detén la grabación. El `Profiler` de la aplicación informa de la duración del subárbol combinado. Usa DevTools para atribuir costes concretos.
3. Repite con el mismo dispositivo y datos. Separa montaje de actualizaciones. Las mediciones de desarrollo incluyen trabajo adicional. Un build normal de producción puede no invocar el callback de profiling.
4. En Network recarga el inicio y visita administración. Compara bytes transferidos y tiempos. El panel difiere Recharts hasta que su ruta se necesita. Separar dependencias compartidas mejora la posibilidad de reutilizar caché entre builds pero no elimina sus bytes.

La transición cambia prioridad. React puede desechar trabajo de render que ya perdió relevancia. Una función síncrona larga aún ocupa el hilo hasta devolver el control. Para millones de filas considera paginar en servidor o descargar el cálculo en un worker. Evita envolver en transiciones el valor que controla un input.

**Lectura.** [`features/learning/Concurrent.tsx`](../web/src/features/learning/Concurrent.tsx), [`routes/router.ts`](../web/src/routes/router.ts), [instalación oficial](https://react.dev/learn/react-compiler/installation) y [Profiler](https://react.dev/reference/react/Profiler).

**Entrevista.** ¿Cuándo conservarías un callback manual con el compilador activo? Justifica una restricción de identidad observable en una integración y mídela. **Ejercicio.** Sustituye la lista por 150 y luego 15 000 lotes. Registra al menos cinco commits por tamaño y compara la mediana sin mezclar los montajes.
