// Página del catálogo: filtros en la URL, lista de productos de GraphQL y paginación con "Cargar más".

// Estado local para el botón de cargar más y la caja de búsqueda.
import { useState, type FormEvent } from 'react';
// useQuery ejecuta una consulta y vuelve a pintar el componente cuando llegan los datos.
import { useQuery } from '@apollo/client/react';
// Los filtros viven en la URL (?q=café&categoria=Café) para poder compartir el enlace.
import { useSearchParams } from 'react-router';
// Componentes.
import { ErrorMessage } from '../components/ErrorMessage';
import { ProductCard } from '../components/ProductCard'; // Importa ProductCard.
// Operaciones tipadas.
import { CATEGORIES_QUERY, PRODUCTS_QUERY } from '../graphql/operations';
// Tipo del filtro generado por codegen.
import type { ProductFilter } from '../gql/graphql';
// Traducción de errores.
import { toUiError } from '../lib/errors';

// Productos por página.
export const PAGE_SIZE = 6;

// Página del catálogo.
export function CatalogPage() {
  // Parámetros de la URL.
  const [params, setParams] = useSearchParams();
  // Texto que el usuario escribe antes de buscar.
  const [searchDraft, setSearchDraft] = useState(params.get('q') ?? '');
  // true mientras se pide la página siguiente.
  const [loadingMore, setLoadingMore] = useState(false);

  // Construimos el filtro de GraphQL a partir de la URL (sin campos vacíos).
  const filter: ProductFilter = {
    // Búsqueda.
    ...(params.get('q') ? { search: params.get('q') } : {}),
    // Categoría.
    ...(params.get('categoria') ? { category: params.get('categoria') } : {}),
    // Solo disponibles.
    ...(params.get('disponibles') === '1' ? { inStockOnly: true } : {}),
  }; // Cierra el bloque.

  // Consulta del catálogo. Si cambia el filtro, Apollo hace una consulta nueva (otra entrada de la caché).
  const { data, loading, error, refetch, fetchMore } = useQuery(PRODUCTS_QUERY, { variables: { filter, first: PAGE_SIZE } });
  // Categorías para el desplegable.
  const { data: categoriesData } = useQuery(CATEGORIES_QUERY);

  // Cambia un parámetro de la URL; si el valor está vacío, lo quita.
  function setParam(name: string, value: string | null) {
    // Partimos de los parámetros actuales.
    const next = new URLSearchParams(params);
    // Ponemos o quitamos el valor.
    if (value) next.set(name, value);
    else next.delete(name); // Si no, ejecuta esta otra rama.
    // Actualizamos la URL (y con ella, el filtro).
    setParams(next);
  } // Cierra el bloque.

  // Envía la búsqueda.
  function handleSearch(event: FormEvent<HTMLFormElement>) {
    // Evita que el formulario recargue la página.
    event.preventDefault();
    // Guardamos el texto en la URL.
    setParam('q', searchDraft.trim() || null);
  } // Cierra el bloque.

  // Pide la página siguiente y Apollo la junta con la anterior (relayStylePagination en apollo/client.ts).
  async function handleLoadMore() {
    // Mostramos el estado de carga.
    setLoadingMore(true);
    // Mismas variables con el cursor final.
    try {
      // fetchMore NO reemplaza la lista: la política de caché añade los nuevos edges.
      await fetchMore({ variables: { after: data?.products.pageInfo.endCursor } });
    } finally { // Este bloque se ejecuta siempre, haya error o no.
      // Pase lo que pase, quitamos el estado de carga.
      setLoadingMore(false);
    } // Cierra el bloque.
  } // Cierra el bloque.

  // Edges de la página (o lista vacía mientras carga).
  const edges = data?.products.edges ?? [];

  // Marcado de la página.
  return (
    // Sección del catálogo.
    <section>
      {/* Título. */}
      <h1>Catálogo</h1>
      {/* Filtros. */}
      <div className="filters">
        {/* Búsqueda con su propio formulario para que Enter la envíe. */}
        <form role="search" onSubmit={handleSearch} className="search">
          {/* Etiqueta visible. */}
          <label>
            {/* Texto de la etiqueta. */}
            Buscar
            {/* Campo controlado. */}
            <input type="search" value={searchDraft} onChange={(event) => setSearchDraft(event.target.value)} placeholder="café, molino..." />
          {/* Cierra <label>. */}
          </label>
          {/* Botón de búsqueda. */}
          <button type="submit" className="button secondary">
            {/* Texto visible. */}
            Buscar
          {/* Cierra <button>. */}
          </button>
        {/* Cierra <form>. */}
        </form>
        {/* Categoría. */}
        <label>
          {/* Texto de la etiqueta. */}
          Categoría
          {/* Desplegable: cambiarlo actualiza la URL al instante. */}
          <select value={params.get('categoria') ?? ''} onChange={(event) => setParam('categoria', event.target.value || null)}>
            {/* Opción sin filtro. */}
            <option value="">Todas</option>
            {/* Una opción por categoría que devuelve la API. */}
            {categoriesData?.categories.map((category) => (
              // key ayuda a React a identificar cada opción.
              <option key={category} value={category}>
                {/* Muestra el valor en pantalla. */}
                {category}
              {/* Cierra <option>. */}
              </option>
            // Cierra el bloque.
            ))}
          {/* Cierra <select>. */}
          </select>
        {/* Cierra <label>. */}
        </label>
        {/* Solo disponibles. */}
        <label className="checkbox">
          {/* Casilla. */}
          <input type="checkbox" checked={params.get('disponibles') === '1'} onChange={(event) => setParam('disponibles', event.target.checked ? '1' : null)} />
          {/* Texto. */}
          Solo con stock
        {/* Cierra <label>. */}
        </label>
      {/* Cierra <div>. */}
      </div>

      {/* Error de la consulta, con reintento. */}
      {error && <ErrorMessage error={toUiError(error)} onRetry={() => void refetch()} />}
      {/* Carga inicial. */}
      {loading && !data && <p aria-live="polite">Cargando productos…</p>}
      {/* Total. */}
      {data && <p className="muted">{data.products.totalCount} productos</p>}
      {/* Sin resultados. */}
      {data && edges.length === 0 && <p>No encontramos productos con esos filtros.</p>}

      {/* Rejilla de productos. */}
      <div className="grid">
        {/* Recorre la lista y pinta un elemento por cada valor. */}
        {edges.map(({ node }) => (
          // Una tarjeta por producto; el id es la clave estable.
          <ProductCard key={node.id} product={node} />
        // Cierra el bloque.
        ))}
      {/* Cierra <div>. */}
      </div>

      {/* Paginación. */}
      {data?.products.pageInfo.hasNextPage && (
        // Botón para pedir más.
        <button type="button" className="button secondary load-more" onClick={() => void handleLoadMore()} disabled={loadingMore}>
          {/* Muestra el valor en pantalla. */}
          {loadingMore ? 'Cargando…' : 'Cargar más'}
        {/* Cierra <button>. */}
        </button>
      // Cierra la expresión de JSX.
      )}
    {/* Cierra <section>. */}
    </section>
  // Cierra el paréntesis.
  );
} // Cierra el bloque.
