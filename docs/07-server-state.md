# 07 · Caché, mutaciones y coherencia

El estado remoto es una observación con una antigüedad. Aunque el servicio sea MSW, una petición puede fallar o llegar tarde. Query conserva resultados por clave, comparte peticiones coincidentes y notifica a los consumidores. Una función `queryOptions` reutiliza la misma clave y función en loader y componente.

| Clave | Lectores | Evento que la invalida |
| --- | --- | --- |
| `['products']` | Inicio, favoritos, inventario y bolsa | Cambiar catálogo o comprar |
| `['products', id]` | Ficha | El prefijo anterior cubre el detalle |
| `['catalog', params]` | Página de búsqueda | Cambio de precio, inventario o producto |
| `['orders', email]` | Perfil y administración | Compra o actualización de pedido |
| `['session']` | Cabecera y guardas | Login y logout escriben la caché explícitamente |

La ventana de frescura es de 30 segundos para consultas ordinarias. Superarla permite revalidar ante determinados disparadores, como un montaje. No implica petición periódica. Una invalidación marca resultados como obsoletos y actualiza lectores activos. Diferencia `isPending`, que describe ausencia de éxito o fallo previo, de `isFetching`, que indica trabajo en red incluso con datos previos.

## Deshacer sin perder otra escritura

Al cambiar el estado de un pedido en `Dashboard`, se cancelan lecturas que podrían sobrescribirlo. Se conserva la instantánea previa y se sustituye la fila mediante `map`. Ante error se restaura esa instantánea. Al finalizar se invalida la consulta exacta. Se bloquean cambios de estado concurrentes para que una restauración completa no borre otra edición válida. Con edición simultánea necesitarías versionado o reversión por operación.

La compra espera la confirmación del mock para limpiar la bolsa. Mostrar antes un voto optimista es razonable en el laboratorio. Mostrar un pedido confirmado antes de verificar el stock sería engañoso.

## Experimento

En `/learning?lesson=Network` remonta ambos lectores durante la ventana de frescura. Compara DevTools Network con [`features/learning/Network.tsx`](../web/src/features/learning/Network.tsx). Un efecto manual requiere abortar al desmontar y manejar errores. Para una petición aislada sin caché compartida puede bastar. Evita copiar resultados de Query a `useState` para filtrarlos.

**Lectura.** [`app/client.ts`](../web/src/app/client.ts), [`lib/api.ts`](../web/src/lib/api.ts), [`features/admin/Dashboard.tsx`](../web/src/features/admin/Dashboard.tsx) y [actualizaciones optimistas](https://tanstack.com/query/latest/docs/framework/react/guides/optimistic-updates).

**Entrevista.** ¿Qué pasaría si la página faltara en la clave? Una búsqueda podría devolver resultados de otra. **Ejercicio.** Simula un 503 al cambiar un pedido. Verifica el valor transitorio, la restauración y la respuesta tras recargar. Consulta la prueba de administrador en [Playwright](../web/e2e/store.spec.ts).
