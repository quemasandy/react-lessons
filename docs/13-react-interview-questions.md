# 13 · 54 preguntas de entrevista con respuestas

Practica recuperando una idea, justificando una decisión y mostrando evidencia. Esta guía sirve para entrenar razonamiento técnico una vez que has ejecutado un flujo. Evita memorizarla como un guion. Cada respuesta apunta al código en el que puedes contrastarla.

**Ejercicio de entrevista.** Elige una pregunta por nivel y responde antes de leer la solución. Localiza la implementación, explica una alternativa válida y predice un fallo si se incumple su contrato. Si la respuesta solo nombra una API, repite con un ejemplo observable.

## Fundamentos

### 1. ¿Qué representa JSX?

Describe elementos y sus relaciones. Al evaluar Home se obtiene una descripción para React, que decide después qué cambios necesita el DOM. [Ver Home.tsx](../web/src/features/home/Home.tsx)

### 2. ¿Qué diferencia hay entre un elemento y un componente?

CoffeeCard es una función que React puede invocar. La expresión JSX que indica CoffeeCard y sus props produce un elemento concreto del árbol. [Ver CoffeeCard.tsx](../web/src/features/catalog/CoffeeCard.tsx)

### 3. ¿Por qué tratar las props como inmutables?

Pueden ser referencias compartidas entre lectores. Cambiar product.stock en Options alteraría lo que observa otra pantalla sin notificar a la caché. [Ver Details.tsx](../web/src/features/product/Details.tsx)

### 4. ¿Qué problema resuelve children?

Permite que la bolsa inserte el cupón y el checkout inserte un enlace en la misma estructura de precio. El resumen desconoce las decisiones de cada página. [Ver Summary.tsx](../web/src/features/cart/Summary.tsx)

### 5. ¿Qué hace controlado a Quantity?

Su valor viene del padre. Los botones solo comunican otra cantidad posible mediante onChange. El padre puede aceptar, limitar o ignorar la propuesta. [Ver Quantity.tsx](../web/src/features/cart/Quantity.tsx)

### 6. ¿Cómo funciona un campo no controlado?

El navegador mantiene el valor después de defaultValue. ProductEditor lo lee con FormData al guardar. Es útil si escribir no cambia otras vistas. [Ver ProductEditor.tsx](../web/src/features/admin/ProductEditor.tsx)

### 7. ¿Por qué usar el id como key?

Una reordenación debería preservar la identidad de cada café. Una posición identifica el lugar y puede corresponder a otro lote en la próxima lista. [Ver CoffeeCard.tsx](../web/src/features/catalog/CoffeeCard.tsx)

### 8. ¿Por qué el id de producto es insuficiente en la bolsa?

Dos moliendas del mismo lote requieren edición independiente. lineKey combina id, tamaño y molienda. La cantidad puede cambiar sin crear una fila. [Ver pricing.ts](../web/src/features/cart/pricing.ts)

### 9. ¿Qué significa que el estado sea una instantánea?

Un handler sigue leyendo el valor del render que lo creó. Pedir una actualización cambia lo que recibirá una invocación posterior. [Ver Snapshot.tsx](../web/src/features/learning/Snapshot.tsx)

### 10. ¿Qué ocurre con tres incrementos consecutivos?

Tres reemplazos calculados con la misma instantánea entregan el mismo resultado. Tres funciones reciben sucesivamente el resultado anterior y suman tres. [Ver Snapshot.tsx](../web/src/features/learning/Snapshot.tsx)

### 11. ¿Qué es batching?

React puede procesar juntas varias actualizaciones y evitar estados visuales intermedios. La cola conserva el significado y el orden de los actualizadores. [Ver Snapshot.tsx](../web/src/features/learning/Snapshot.tsx)

### 12. ¿Cómo reiniciar una selección al cambiar de recurso?

Una key distinta en el contenedor de Gallery y Options pide una identidad nueva. El nuevo lote empieza con sus valores iniciales. [Ver Details.tsx](../web/src/features/product/Details.tsx)

### 13. ¿Por qué crear otro array al editar?

Conserva el valor histórico y permite comparar referencias. Las líneas intactas se reutilizan sin modificar los objetos de la instantánea previa. [Ver store.ts](../web/src/features/cart/store.ts)

### 14. ¿Qué es renderizado condicional?

Una expresión puede elegir subárboles según el estado actual. Featured muestra carga, error, vacío o tarjetas, evitando ofrecer acciones que aún no tienen datos. [Ver Home.tsx](../web/src/features/home/Home.tsx)

### 15. ¿Cuándo elevarías el estado?

Cuando dos descendientes necesitan una misma decisión. Options conserva cantidad para que el control y el precio lean el mismo valor. [Ver Details.tsx](../web/src/features/product/Details.tsx)

### 16. ¿Qué riesgo tiene guardar el total en Zustand?

Podría sobrevivir a un cambio de precio o envío y divergir de los datos actuales. quote lo deriva para cada conjunto de entradas. [Ver pricing.ts](../web/src/features/cart/pricing.ts)

### 17. ¿Qué diferencia hay entre pasar una función y llamarla en JSX?

Pasar close permite que el evento futuro la ejecute. Invocarla durante el render cerraría el diálogo al intentar dibujarlo. [Ver Layout.tsx](../web/src/components/layout/Layout.tsx)

### 18. ¿Qué investiga Strict Mode?

En desarrollo puede repetir trabajo de render y ciclos de preparación y limpieza para revelar impurezas o fugas. Una operación externa debe tolerar el ciclo correspondiente. [Ver main.tsx](../web/src/main.tsx)

## Intermedio

### 19. ¿Cuándo utilizar useEffect?

Cuando un componente debe sincronizarse con un recurso externo. Timer adquiere un intervalo al montarse y lo libera al desmontarse. [Ver Effects.tsx](../web/src/features/learning/Effects.tsx)

### 20. ¿Cómo evitar una clausura obsoleta en el reloj?

El actualizador funcional recibe los segundos pendientes y el evento de efecto accede a la velocidad vigente. Cambiar velocidad no reinicia el intervalo. [Ver Effects.tsx](../web/src/features/learning/Effects.tsx)

### 21. ¿Qué distingue una ref de un estado?

La identidad del objeto persiste y cambiar current no solicita una nueva pantalla. Un nodo DOM cabe en una ref. El ancho que se muestra vive en estado. [Ver Effects.tsx](../web/src/features/learning/Effects.tsx)

### 22. ¿Qué coste tiene useLayoutEffect?

La configuración síncrona bloquea la pintura hasta terminar. El reloj instala allí un observador de geometría. Para trabajo sin requisitos de presentación basta un efecto pasivo. [Ver Effects.tsx](../web/src/features/learning/Effects.tsx)

### 23. ¿Qué aporta un hook personalizado?

Encapsula las reglas para leer una capacidad. useTheme comprueba el proveedor y devuelve una interfaz uniforme, sin crear por sí solo una fuente global. [Ver theme.ts](../web/src/hooks/theme.ts)

### 24. ¿Cuándo escogerías useReducer?

Cuando varias acciones deben preservar invariantes compartidas. La función reduce concentra deduplicación y vaciado y permite probar transiciones como funciones puras. [Ver Reducer.tsx](../web/src/features/learning/Reducer.tsx)

### 25. ¿Qué provoca una actualización de consumidores de contexto?

React compara el valor del proveedor con Object.is. Un nuevo valor propaga cambios a los lectores. El tema tiene pocos cambios y alcance amplio. [Ver ThemeProvider.tsx](../web/src/app/ThemeProvider.tsx)

### 26. ¿Qué ventaja tiene un selector de Zustand?

Permite observar solo el booleano que importa a una tarjeta. Guardar otro lote puede dejar idéntico ese resultado aunque cambie el array. [Ver Favorite.tsx](../web/src/features/wishlist/Favorite.tsx)

### 27. ¿Por qué usar useId en un formulario?

Permite enlazar etiqueta y campo sin colisiones entre copias. Para la reconciliación de filas se necesita el identificador estable del dato. [Ver Owners.tsx](../web/src/features/learning/Owners.tsx)

### 28. ¿Por qué poner filtros en la URL?

La navegación, los marcadores, el historial y la recarga representan la misma selección. El control lee directamente los parámetros validados. [Ver Catalog.tsx](../web/src/features/catalog/Catalog.tsx)

### 29. ¿Para qué sirve Zod con TypeScript estricto?

La URL y los datos enviados por red existen en ejecución. El esquema puede descartar una página inválida conservando una región válida. [Ver filters.ts](../web/src/features/catalog/filters.ts)

### 30. ¿Qué incluye una query key?

Todo parámetro que define el recurso. Región y página cambian el catálogo. La vista de lista deja intacta la respuesta y se excluye de la clave. [Ver api.ts](../web/src/lib/api.ts)

### 31. ¿Cómo interpretar staleTime?

Es una ventana de frescura. Al terminar, una nueva suscripción u otro disparador puede revalidar. La expiración por sí sola no programa peticiones periódicas. [Ver client.ts](../web/src/app/client.ts)

### 32. ¿Qué diferencia hay entre precarga y espera de datos?

La portada anticipa la lista sin detener el render. La ruta de detalle espera ensureQueryData para garantizar una entrada antes de presentar la ficha. [Ver router.ts](../web/src/routes/router.ts)

### 33. ¿Cuándo cancelarías una petición?

Al abandonar un efecto cuya respuesta ya no interesa. AbortController comunica cancelación y el lector evita presentar un aborto intencional como error. [Ver Network.tsx](../web/src/features/learning/Network.tsx)

### 34. ¿Cómo conservar campos entre pasos?

Mantén la instancia del formulario en un ancestro estable y cambia solo los campos visibles. Al volver, la misma instancia conserva sus valores. [Ver CheckoutPage.tsx](../web/src/features/checkout/CheckoutPage.tsx)

### 35. ¿Cómo se expresa una regla entre campos?

superRefine inspecciona el país y añade incidencias con una ruta como province o postal. Así el mensaje se asocia al dato corregible. [Ver schema.ts](../web/src/features/checkout/schema.ts)

### 36. ¿Qué hace útil una prueba de error recuperable?

Fuerza un fallo único en la frontera HTTP, busca la alerta, reintenta con un clic y comprueba que aparece un campo real del formulario. [Ver checkout.integration.test.tsx](../web/src/features/checkout/checkout.integration.test.tsx)

## Avanzado

### 37. ¿Cómo distingues render, reconciliación y commit?

Render calcula una descripción, reconciliación empareja nodos y commit aplica lo necesario. Profiler registra trabajo asociado a commits aunque algunos nodos permanezcan iguales. [Ver Concurrent.tsx](../web/src/features/learning/Concurrent.tsx)

### 38. ¿Qué hace React Compiler?

Analiza componentes y hooks para reutilizar cálculos y JSX cuando puede demostrar que las entradas lo permiten. Sigue requiriendo pureza y permite comparar con la versión manual. [Ver Concurrent.tsx](../web/src/features/learning/Concurrent.tsx)

### 39. ¿Cuándo es valioso useMemo?

Si un cálculo medido es costoso y sus entradas se mantienen entre renders. El filtrado de 15 000 lotes muestra esa condición. Perder el valor memorizado debe ser seguro. [Ver Concurrent.tsx](../web/src/features/learning/Concurrent.tsx)

### 40. ¿Qué colaboración hay entre useCallback y memo?

Un callback estable permite que la comparación de props de una fila memorizada tenga éxito. Si cambian otras props, estabilizar solo esa función aporta poco. [Ver Concurrent.tsx](../web/src/features/learning/Concurrent.tsx)

### 41. ¿Qué trabajo admite una transición?

Una reordenación puede esperar mientras se atiende una nueva entrada. El texto del input controlado debe seguir actualizándose de inmediato. [Ver Concurrent.tsx](../web/src/features/learning/Concurrent.tsx)

### 42. ¿Es useDeferredValue un debounce?

No impone una demora fija. Permite renderizar con una entrada previa mientras se prepara la vista más reciente. Las peticiones necesitan una política independiente. [Ver Concurrent.tsx](../web/src/features/learning/Concurrent.tsx)

### 43. ¿Qué contrato exige useSyncExternalStore?

Una función de suscripción que devuelve limpieza y una lectura coherente del snapshot. El booleano de conectividad permanece estable hasta que cambia el navegador. [Ver Effects.tsx](../web/src/features/learning/Effects.tsx)

### 44. ¿Por qué añadir un evento local además de storage?

La pestaña que escribe no recibe su propio evento storage. El evento de simulación avisa al lector de que MSW consumió el siguiente fallo. [Ver network.ts](../web/src/mocks/network.ts)

### 45. ¿Qué distingue useActionState de un setter simple?

La acción recibe el resultado previo y el payload. Puede esperar una respuesta y exponer estado pendiente. El contador muestra el resultado confirmado. [Ver Actions.tsx](../web/src/features/learning/Actions.tsx)

### 46. ¿Cómo revierte useOptimistic una operación rechazada?

La vista temporal vive mientras dura la acción. Si el resultado confirmado no incorpora el voto, al finalizar reaparece la cantidad anterior. [Ver Actions.tsx](../web/src/features/learning/Actions.tsx)

### 47. ¿Cómo evitar que una respuesta tardía pise un cambio optimista?

Cancela lecturas en curso, conserva una instantánea, modifica la caché, restaura ante error e invalida al finalizar. Se serializan los cambios para simplificar la restauración. [Ver Dashboard.tsx](../web/src/features/admin/Dashboard.tsx)

### 48. ¿Qué activa Suspense aquí?

El componente lazy necesita resolver un módulo pendiente y muestra el fallback más próximo. Un fetch convencional dentro de un efecto ocurre después del render. [Ver Boundary.tsx](../web/src/features/learning/Boundary.tsx)

### 49. ¿Qué errores no captura un límite de render?

Excepciones en eventos, fallos asincrónicos ordinarios y excepciones del propio límite requieren tratamiento aparte. Catch protege el render de OriginNote. [Ver Boundary.tsx](../web/src/features/learning/Boundary.tsx)

### 50. ¿Qué conserva un portal?

Su posición lógica en React. Los eventos y el contexto siguen el árbol de componentes aunque el nodo se inserte en body. [Ver Boundary.tsx](../web/src/features/learning/Boundary.tsx)

### 51. ¿Qué responsabilidades adicionales tiene un diálogo accesible?

Nombre, foco inicial y restaurado, modalidad y escape por teclado. Base UI proporciona primitivas que se componen con el contenido de cada pantalla. [Ver dialog.tsx](../web/src/components/ui/dialog.tsx)

### 52. ¿Por qué beforeLoad no asegura los datos?

La aplicación y el almacenamiento están bajo control del visitante. Una API real debe comprobar identidad y autorización en cada petición. [Ver router.ts](../web/src/routes/router.ts)

### 53. ¿Cómo evitar aceptar una compra cuyo precio ya cambió?

Recalcula el total y el inventario al recibir la operación y compara expectedTotal. En producción se añadirían escritura transaccional e idempotencia. [Ver handlers.ts](../web/src/mocks/handlers.ts)

### 54. ¿Cómo pruebas que el historial resiste un borrado?

Completa una compra, elimina el lote como administrador y vuelve a solicitar el historial del cliente. El nombre y el importe provienen del snapshot del pedido. [Ver store.integration.test.ts](../web/src/mocks/store.integration.test.ts)
