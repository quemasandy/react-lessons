# 14 · Criterios para revisar React moderno

Una revisión útil pregunta por el comportamiento ante una nueva entrada, un render interrumpido, una recarga o una petición fallida. Los criterios siguientes tienen excepciones que conviene reconocer en lugar de tratarlos como prohibiciones mecánicas.

## Revisar un cambio de requisitos

Imagina que el departamento comercial desea mostrar el ahorro por volumen. Una primera propuesta introduce un setter para el descuento y un efecto para mantenerlo actualizado. Prueba mentalmente un cambio simultáneo de precio y cantidad. El primer render leería el descuento anterior. La actualización del efecto solicitaría otro render y dependería de una lista perfecta de dependencias.

Calcula el ahorro a partir de `priceFor`, las unidades y la cantidad. Si más tarde se emite una factura, conserva allí el importe histórico. Esa decisión cambia la semántica de la cifra.

| Pregunta de revisión | Aplicación | Riesgo que evita |
| --- | --- | --- |
| ¿Qué dispara el trabajo? | Enviar el pedido en el handler del formulario | Doble escritura al remontar |
| ¿Existe una fuente externa? | Limpiar el intervalo de Timer y el observador | Recursos vivos tras desmontar |
| ¿Es estable la identidad? | Variante por id, peso y molienda | Fusionar intenciones diferentes |
| ¿Cuánto dura el dato? | URL para filtros y estado local para galería | Perder la búsqueda compartida |
| ¿Hace falta compartir? | Selector booleano de Favorite | Renderizar lectores de otras filas |
| ¿Qué ve la persona al fallar? | Mensaje y reintento del formulario | Perder el trabajo ya realizado |
| ¿Cómo se mide? | Profiler y Network | Añadir memoización sin evidencia |
| ¿Es accesible sin ratón? | Nombres, foco y botones reales | Acciones inaccesibles para teclado |

Los efectos son apropiados al sincronizar sistemas externos. No son el lugar para recrear la lógica de un evento o para calcular datos disponibles durante el render. La comparación con una implementación manual en el laboratorio ayuda a reconocer la excepción.

**Lectura.** [`features/cart/pricing.ts`](../web/src/features/cart/pricing.ts), [`features/learning/Effects.tsx`](../web/src/features/learning/Effects.tsx), [`features/wishlist/Favorite.tsx`](../web/src/features/wishlist/Favorite.tsx), [You Might Not Need an Effect](https://react.dev/learn/you-might-not-need-an-effect) y [Keeping Components Pure](https://react.dev/learn/keeping-components-pure).

**Entrevista.** ¿Qué indicio te haría pedir que se elimine un efecto durante una revisión? Busca un setter que solo combina props y estado. **Ejercicio.** Implementa el ahorro por volumen y escribe una prueba que cambie simultáneamente peso y cantidad. Comprueba que no queda un importe transitorio de la selección anterior.
