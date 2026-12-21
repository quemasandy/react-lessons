# 06 · Tratar la URL como entrada tipada

Un router conecta direcciones, historial y componentes. La URL puede ser editada a mano y sobrevive a una recarga. En esta aplicación los parámetros de ruta identifican un recurso y la búsqueda describe una vista reproducible del catálogo.

Prueba `/shop?region=Loja&roast=Light&max=25&view=list`. El router valida cada campo con Zod. Un `page=-4` se descarta conservando la región. `loaderDeps` describe qué selección interesa al loader. `catalogQuery` excluye `view` antes de formar la clave de red. El mismo registro puede alimentar ambas presentaciones.

## Datos, código y acceso

1. El árbol explícito y la ampliación de `Register` dan tipos a los destinos de `Link` y a los parámetros.
2. `defaultPreload: 'intent'` anticipa navegación. La ruta de catálogo llama a `prefetchQuery` y deja mostrar controles y skeletons. La ficha espera `ensureQueryData` para disponer del registro antes del render.
3. `lazyRouteComponent` carga las pantallas bajo demanda. Entrar al inicio no requiere construir los gráficos administrativos.
4. `beforeLoad` consulta la identidad y puede lanzar `redirect`. El contexto resultante permite que `Account` conozca el usuario sin volver a validar nulos.

Usa búsqueda para filtros compartibles, página y orden. Prefiere estado local para el menú abierto o la foto activa. Evita datos personales en URLs y entradas de historial por cada tecla. La búsqueda de texto usa reemplazo. Los filtros navegables admiten Atrás.

Un detalle importante al estudiar recargas es que el servidor estático debe devolver la SPA al visitar una ruta profunda. El servidor de desarrollo y la vista previa de Vite resuelven esta necesidad local.

**Lectura.** [`routes/router.ts`](../web/src/routes/router.ts), [`features/catalog/filters.ts`](../web/src/features/catalog/filters.ts), [`features/catalog/Catalog.tsx`](../web/src/features/catalog/Catalog.tsx) y [parámetros de búsqueda](https://tanstack.com/router/latest/docs/framework/react/guide/search-params).

**Entrevista.** ¿Por qué validar si TypeScript ya conoce el tipo? Los enlaces externos llegan en ejecución. ¿Qué ventaja tiene precargar sin esperar? La interfaz puede mostrar su propio estado pendiente. **Ejercicio.** Añade `available=true` y cubre enlaces manuales, recarga y reinicio de página al filtrar. Comprueba que la clave de caché cambia.
