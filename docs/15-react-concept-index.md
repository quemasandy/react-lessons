# 15 · Índice de 65 conceptos

Este mapa permite pasar de una duda a un ejemplo verificable. Busca el concepto, abre el archivo y localiza el símbolo. Las referencias llevan a la documentación oficial. **B** indica básico, **I** intermedio y **A** avanzado. Los ejemplos bajo `learning/` aíslan alternativas que sería costoso introducir en la tienda.

Utiliza el índice para consultas puntuales. Para una primera lectura sigue el [recorrido ordenado](00-learning-roadmap.md). Evita copiar una técnica solo porque figura aquí. Comprueba qué restricción satisface y qué coste tiene.


## Fundamentos

| Concepto | Definición | Archivo | Símbolo | Uso | Nivel | Referencia oficial |
| --- | --- | --- | --- | --- | --- | --- |
| JSX | Describe el árbol de elementos | [home/Home.tsx](../web/src/features/home/Home.tsx) | `Home` | Inicio | B | [Guía](https://react.dev/learn/writing-markup-with-jsx) |
| Componente funcional | Calcula una vista a partir de entradas | [catalog/CoffeeCard.tsx](../web/src/features/catalog/CoffeeCard.tsx) | `CoffeeCard` | Tarjeta de café | B | [Guía](https://react.dev/learn/your-first-component) |
| Props | Contrato de datos de un render | [cart/Quantity.tsx](../web/src/features/cart/Quantity.tsx) | `Quantity` | Cantidad y límites | B | [Guía](https://react.dev/learn/passing-props-to-a-component) |
| Children | Contenido anidado entregado por el padre | [cart/Summary.tsx](../web/src/features/cart/Summary.tsx) | `Summary` | Cupón o revisión | B | [Guía](https://react.dev/learn/passing-props-to-a-component#passing-jsx-as-children) |
| Composición | Combinar piezas sin herencia | [App.tsx](../web/src/App.tsx) | `App` | Proveedores de la aplicación | B | [Guía](https://react.dev/learn/passing-props-to-a-component) |
| Render condicional | Elegir la vista por estado | [home/Home.tsx](../web/src/features/home/Home.tsx) | `Featured` | Carga, fallo, vacío o catálogo | B | [Guía](https://react.dev/learn/conditional-rendering) |
| Listas | Transformar datos en elementos | [catalog/CoffeeCard.tsx](../web/src/features/catalog/CoffeeCard.tsx) | `Coffees` | Cuadrícula y lista | B | [Guía](https://react.dev/learn/rendering-lists) |
| Keys | Identidad estable entre hermanos | [cart/pricing.ts](../web/src/features/cart/pricing.ts) | `lineKey` | Variantes de la bolsa | B | [Guía](https://react.dev/learn/rendering-lists#keeping-list-items-in-order-with-key) |
| Eventos | Funciones que responden a acciones | [wishlist/Favorite.tsx](../web/src/features/wishlist/Favorite.tsx) | `Favorite` | Guardar lote | B | [Guía](https://react.dev/learn/responding-to-events) |
| Controlado | El padre determina el valor mostrado | [catalog/Catalog.tsx](../web/src/features/catalog/Catalog.tsx) | `Catalog` | Búsqueda | B | [Guía](https://react.dev/reference/react-dom/components/input) |
| No controlado | El DOM mantiene el valor editable | [admin/ProductEditor.tsx](../web/src/features/admin/ProductEditor.tsx) | `ProductEditor` | Edición con FormData | B | [Guía](https://react.dev/reference/react-dom/components/input) |
| Ciclo de vida | Montaje, actualización y desmontaje | [learning/Effects.tsx](../web/src/features/learning/Effects.tsx) | `Timer` | Reloj de infusión | I | [Guía](https://react.dev/learn/lifecycle-of-reactive-effects) |
| Render y re-render | Calcular una versión de la UI | [learning/Snapshot.tsx](../web/src/features/learning/Snapshot.tsx) | `Tally` | Cambio de cantidad | B | [Guía](https://react.dev/learn/render-and-commit) |
| Reconciliación | Emparejar elementos por identidad | [product/Details.tsx](../web/src/features/product/Details.tsx) | `Details` | Cambio de lote | I | [Guía](https://react.dev/learn/preserving-and-resetting-state) |
| Commit y DOM | Aplicar cambios y actualizar refs | [learning/Concurrent.tsx](../web/src/features/learning/Concurrent.tsx) | `Concurrent` | Medición del resultado | I | [Guía](https://react.dev/learn/render-and-commit) |
| Snapshot | Datos capturados por el render actual | [learning/Snapshot.tsx](../web/src/features/learning/Snapshot.tsx) | `Tally` | Simular tres clics agrupados | B | [Guía](https://react.dev/learn/state-as-a-snapshot) |
| Batching | Agrupar operaciones de la cola | [learning/Snapshot.tsx](../web/src/features/learning/Snapshot.tsx) | `increment` | Práctica de cantidad | I | [Guía](https://react.dev/learn/queueing-a-series-of-state-updates) |
| Inmutabilidad | Reemplazar solo los datos modificados | [cart/store.ts](../web/src/features/cart/store.ts) | `useCart` | Añadir o editar variantes | I | [Guía](https://react.dev/learn/updating-arrays-in-state) |
| Elevar estado | Compartir una decisión en el ancestro común | [product/Details.tsx](../web/src/features/product/Details.tsx) | `Options` | Precio y cantidad | B | [Guía](https://react.dev/learn/sharing-state-between-components) |
| Estado derivado | Calcular durante el render | [cart/pricing.ts](../web/src/features/cart/pricing.ts) | `quote` | Subtotal y envío | B | [Guía](https://react.dev/learn/choosing-the-state-structure) |
| Estado sincronizado | Duplicar manualmente una cifra muestra el riesgo de desactualización | [learning/Snapshot.tsx](../web/src/features/learning/Snapshot.tsx) | `Tally` | Copia del precio | I | [Guía](https://react.dev/learn/you-might-not-need-an-effect) |
| Preservar y reiniciar | Mantener identidad o cambiar la key | [product/Details.tsx](../web/src/features/product/Details.tsx) | `Details` | Selección de imagen por lote | I | [Guía](https://react.dev/learn/preserving-and-resetting-state) |

## Hooks en contexto

| Concepto | Definición | Archivo | Símbolo | Uso | Nivel | Referencia oficial |
| --- | --- | --- | --- | --- | --- | --- |
| useState | Recordar la decisión local | [home/Home.tsx](../web/src/features/home/Home.tsx) | `Hero` | Paisaje visible | B | [Guía](https://react.dev/reference/react/useState) |
| useEffect | Sincronizar con sistemas externos | [app/ThemeProvider.tsx](../web/src/app/ThemeProvider.tsx) | `ThemeProvider` | Tema del documento y almacenamiento | I | [Guía](https://react.dev/reference/react/useEffect) |
| useRef | Retener una referencia sin provocar render | [learning/Effects.tsx](../web/src/features/learning/Effects.tsx) | `Timer` | Nodo observado | B | [Guía](https://react.dev/reference/react/useRef) |
| useContext | Leer un proveedor ancestro | [hooks/theme.ts](../web/src/hooks/theme.ts) | `useTheme` | Tema global | B | [Guía](https://react.dev/reference/react/useContext) |
| useReducer | Aplicar transiciones descritas por acciones | [learning/Reducer.tsx](../web/src/features/learning/Reducer.tsx) | `Reducer` | Lista de orígenes | I | [Guía](https://react.dev/reference/react/useReducer) |
| useMemo | Reutilizar el resultado de un cálculo | [learning/Concurrent.tsx](../web/src/features/learning/Concurrent.tsx) | `Manual` | Filtrado de lotes | I | [Guía](https://react.dev/reference/react/useMemo) |
| useCallback | Conservar identidad de una función | [learning/Concurrent.tsx](../web/src/features/learning/Concurrent.tsx) | `Manual` | Selección de fila | I | [Guía](https://react.dev/reference/react/useCallback) |
| useId | Generar identificadores para etiquetas | [learning/Owners.tsx](../web/src/features/learning/Owners.tsx) | `Owners` | Campo de origen | B | [Guía](https://react.dev/reference/react/useId) |
| useTransition | Marcar trabajo como no urgente | [learning/Concurrent.tsx](../web/src/features/learning/Concurrent.tsx) | `Concurrent` | Invertir el orden | A | [Guía](https://react.dev/reference/react/useTransition) |
| useDeferredValue | Posponer la vista de una entrada | [learning/Concurrent.tsx](../web/src/features/learning/Concurrent.tsx) | `Concurrent` | Búsqueda en lista grande | A | [Guía](https://react.dev/reference/react/useDeferredValue) |
| useLayoutEffect | Configurar trabajo de layout antes de pintar | [learning/Effects.tsx](../web/src/features/learning/Effects.tsx) | `Timer` | Medición de ancho | A | [Guía](https://react.dev/reference/react/useLayoutEffect) |
| useSyncExternalStore | Leer un snapshot externo coherente | [learning/Learning.tsx](../web/src/features/learning/Learning.tsx) | `Simulator` | Controles de latencia y fallos | A | [Guía](https://react.dev/reference/react/useSyncExternalStore) |
| useOptimistic | Proyectar una actualización provisional | [learning/Actions.tsx](../web/src/features/learning/Actions.tsx) | `Actions` | Votos a un lote | A | [Guía](https://react.dev/reference/react/useOptimistic) |
| useActionState | Asociar resultado y pendiente a una acción | [learning/Actions.tsx](../web/src/features/learning/Actions.tsx) | `Actions` | Formulario de votos | A | [Guía](https://react.dev/reference/react/useActionState) |
| useEffectEvent | Leer el último dato desde un evento de efecto | [learning/Effects.tsx](../web/src/features/learning/Effects.tsx) | `Timer` | Velocidad de infusión | A | [Guía](https://react.dev/reference/react/useEffectEvent) |
| Hook personalizado | Reutilizar lógica con hooks | [learning/Effects.tsx](../web/src/features/learning/Effects.tsx) | `useOnline` | Estado de conexión | I | [Guía](https://react.dev/learn/reusing-logic-with-custom-hooks) |

## Patrones avanzados

| Concepto | Definición | Archivo | Símbolo | Uso | Nivel | Referencia oficial |
| --- | --- | --- | --- | --- | --- | --- |
| StrictMode | Detectar impurezas en desarrollo | [main.tsx](../web/src/main.tsx) | `start` | Montaje raíz | I | [Guía](https://react.dev/reference/react/StrictMode) |
| Suspense | Mostrar un fallback durante una suspensión | [learning/Boundary.tsx](../web/src/features/learning/Boundary.tsx) | `Boundary` | Ficha descargada bajo demanda | A | [Guía](https://react.dev/reference/react/Suspense) |
| Error boundary | Aislar un fallo de render de un descendiente | [learning/Boundary.tsx](../web/src/features/learning/Boundary.tsx) | `Catch` | Recuperación del panel | A | [Guía](https://react.dev/reference/react/Component#catching-rendering-errors-with-an-error-boundary) |
| React.lazy | Importar el componente al necesitarlo | [learning/Boundary.tsx](../web/src/features/learning/Boundary.tsx) | `OriginNote` | Nota de origen | I | [Guía](https://react.dev/reference/react/lazy) |
| Portales | Cambiar el destino DOM con contexto intacto | [learning/Boundary.tsx](../web/src/features/learning/Boundary.tsx) | `Boundary` | Indicador flotante | I | [Guía](https://react.dev/reference/react-dom/createPortal) |
| Componentes compuestos | Ofrecer piezas coordinadas mediante una interfaz común | [learning/Boundary.tsx](../web/src/features/learning/Boundary.tsx) | `Card.Title` | Ficha de café | I | [Guía](https://react.dev/learn/passing-props-to-a-component) |
| Concurrencia | Interrumpir el cálculo de otra versión de la vista | [learning/Concurrent.tsx](../web/src/features/learning/Concurrent.tsx) | `Concurrent` | Búsqueda y orden | A | [Guía](https://react.dev/reference/react/startTransition) |
| React Compiler | Automatizar la reutilización de cálculos | [learning/Concurrent.tsx](../web/src/features/learning/Concurrent.tsx) | `Compiled` | Filtrado de lotes | A | [Guía](https://react.dev/learn/react-compiler/introduction) |
| React DevTools | Inspeccionar árbol, props y actualizaciones | [learning/Concurrent.tsx](../web/src/features/learning/Concurrent.tsx) | `Concurrent` | Diagnóstico del laboratorio | I | [Guía](https://react.dev/learn/react-developer-tools) |
| Profiler | Registrar trabajo asociado al commit | [learning/Concurrent.tsx](../web/src/features/learning/Concurrent.tsx) | `Concurrent` | Duración del render del listado | A | [Guía](https://react.dev/reference/react/Profiler) |
| memo | Omitir reevaluaciones con props estables | [learning/Concurrent.tsx](../web/src/features/learning/Concurrent.tsx) | `Pick` | Comparación por filas | I | [Guía](https://react.dev/reference/react/memo) |
| Accesibilidad | Gestionar modalidad, teclado y foco | [ui/dialog.tsx](../web/src/components/ui/dialog.tsx) | `Dialog` | Edición y búsqueda | I | [Guía](https://base-ui.com/react/components/dialog) |

## Datos y herramientas

| Concepto | Definición | Archivo | Símbolo | Uso | Nivel | Referencia oficial |
| --- | --- | --- | --- | --- | --- | --- |
| Estado global | Fuente cliente con suscripción selectiva | [wishlist/store.ts](../web/src/features/wishlist/store.ts) | `useFavorites` | Lista persistente | I | [Guía](https://zustand.docs.pmnd.rs/reference/apis/create) |
| Persistencia | Restaurar datos de cliente tras recargar | [cart/store.ts](../web/src/features/cart/store.ts) | `useCart` | Bolsa y cupón | I | [Guía](https://zustand.docs.pmnd.rs/reference/middlewares/persist) |
| Estado de URL | Representar selección navegable | [catalog/filters.ts](../web/src/features/catalog/filters.ts) | `filtersSchema` | Filtros válidos | I | [Guía](https://tanstack.com/router/latest/docs/framework/react/guide/search-params) |
| Rutas tipadas | Registrar destinos y contexto | [routes/router.ts](../web/src/routes/router.ts) | `router` | Acceso al perfil | I | [Guía](https://tanstack.com/router/latest/docs/framework/react/guide/type-safety) |
| Loader | Preparar el recurso de una navegación | [routes/router.ts](../web/src/routes/router.ts) | `product` | Detalle individual | I | [Guía](https://tanstack.com/router/latest/docs/framework/react/guide/data-loading) |
| Precarga | Anticipar una consulta antes del clic | [catalog/Catalog.tsx](../web/src/features/catalog/Catalog.tsx) | `Catalog` | Página siguiente | I | [Guía](https://tanstack.com/query/latest/docs/framework/react/guides/prefetching) |
| Estado de servidor | Identificar recursos por claves | [lib/api.ts](../web/src/lib/api.ts) | `catalogQuery` | Caché de búsqueda | I | [Guía](https://tanstack.com/query/latest/docs/framework/react/guides/query-keys) |
| Paginación | Separar resultados por página | [catalog/filters.ts](../web/src/features/catalog/filters.ts) | `filterProducts` | Seis cafés por página | I | [Guía](https://tanstack.com/query/latest/docs/framework/react/guides/paginated-queries) |
| Mutación | Representar una escritura asíncrona | [auth/Login.tsx](../web/src/features/auth/Login.tsx) | `Login` | Registro y acceso | I | [Guía](https://tanstack.com/query/latest/docs/framework/react/guides/mutations) |
| Invalidación | Marcar datos para revalidación | [admin/ProductEditor.tsx](../web/src/features/admin/ProductEditor.tsx) | `ProductEditor` | Actualizar inventario | I | [Guía](https://tanstack.com/query/latest/docs/framework/react/guides/query-invalidation) |
| Caché optimista | Modificar y restaurar ante fallo | [admin/Dashboard.tsx](../web/src/features/admin/Dashboard.tsx) | `Dashboard` | Estado del pedido | A | [Guía](https://tanstack.com/query/latest/docs/framework/react/guides/optimistic-updates) |
| Estado de formulario | Suscribir partes de un borrador | [checkout/CheckoutPage.tsx](../web/src/features/checkout/CheckoutPage.tsx) | `CheckoutForm` | Checkout por pasos | I | [Guía](https://tanstack.com/form/latest/docs/framework/react/guides/validation) |
| Validación | Comprobar datos en ejecución | [checkout/schema.ts](../web/src/features/checkout/schema.ts) | `addressSchema` | Dirección internacional | I | [Guía](https://zod.dev/basics) |
| Mock HTTP | Interceptar llamadas del navegador | [mocks/handlers.ts](../web/src/mocks/handlers.ts) | `handlers` | Catálogo y pedidos | I | [Guía](https://mswjs.io/docs/integrations/browser) |
| Prueba de integración | Verificar interacción y servicios juntos | [checkout/checkout.integration.test.tsx](../web/src/features/checkout/checkout.integration.test.tsx) | `openCheckout` | Reintento de formulario | I | [Guía](https://testing-library.com/docs/react-testing-library/intro/) |

**Entrevista.** ¿Qué fila cambiaría al trasladar el carrito a una API compartida entre dispositivos? **Ejercicio.** Escoge un concepto de cada nivel, recorre sus implementaciones y redacta una prueba de comportamiento para el más difícil.
