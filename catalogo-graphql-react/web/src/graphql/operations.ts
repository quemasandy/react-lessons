// Todas las operaciones GraphQL del frontend. Codegen lee este archivo y genera sus tipos en src/gql.

// graphql() devuelve un documento tipado: Apollo sabe qué variables pide y qué datos devuelve.
import { graphql } from '../gql';

// Campos de producto que usan varias pantallas.
export const PRODUCT_FIELDS = graphql(`
  fragment ProductFields on Product { # Fragmento: campos reutilizables de Product.
    id # Campo id.
    name # Campo name.
    description # Campo description.
    category # Campo category.
    priceCents # Campo priceCents.
    stock # Campo stock.
    inStock # Campo inStock.
    imageUrl # Campo imageUrl.
  } # Cierra la selección.
`); // Cierra el documento GraphQL.

// Página del catálogo con filtros y cursor.
export const PRODUCTS_QUERY = graphql(`
  query Products($filter: ProductFilter, $first: Int!, $after: String) { # Consulta Products con sus variables.
    products(filter: $filter, first: $first, after: $after) { # Campo products y los subcampos que pedimos.
      totalCount # Campo totalCount.
      pageInfo { # Campo pageInfo y los subcampos que pedimos.
        hasNextPage # Campo hasNextPage.
        endCursor # Campo endCursor.
      } # Cierra la selección.
      edges { # Campo edges y los subcampos que pedimos.
        cursor # Campo cursor.
        node { # Campo node y los subcampos que pedimos.
          ...ProductFields # Incluye los campos del fragmento ProductFields.
        } # Cierra la selección.
      } # Cierra la selección.
    } # Cierra la selección.
  } # Cierra la selección.
`); // Cierra el documento GraphQL.

// Categorías para el filtro.
export const CATEGORIES_QUERY = graphql(`
  query Categories { # Consulta Categories, sin variables.
    categories # Campo categories.
  } # Cierra la selección.
`); // Cierra el documento GraphQL.

// Campos de pedido que usan la lista, el detalle y las mutaciones.
export const ORDER_FIELDS = graphql(`
  fragment OrderFields on Order { # Fragmento: campos reutilizables de Order.
    id # Campo id.
    status # Campo status.
    customerName # Campo customerName.
    customerEmail # Campo customerEmail.
    totalCents # Campo totalCents.
    createdAt # Campo createdAt.
    updatedAt # Campo updatedAt.
    allowedTransitions # Campo allowedTransitions.
    items { # Campo items y los subcampos que pedimos.
      id # Campo id.
      quantity # Campo quantity.
      unitPriceCents # Campo unitPriceCents.
      subtotalCents # Campo subtotalCents.
      product { # Campo product y los subcampos que pedimos.
        id # Campo id.
        name # Campo name.
        stock # Campo stock.
        inStock # Campo inStock.
      } # Cierra la selección.
    } # Cierra la selección.
  } # Cierra la selección.
`); // Cierra el documento GraphQL.

// Lista de pedidos.
export const ORDERS_QUERY = graphql(`
  query Orders($status: OrderStatus) { # Consulta Orders con sus variables.
    orders(status: $status) { # Campo orders y los subcampos que pedimos.
      ...OrderFields # Incluye los campos del fragmento OrderFields.
    } # Cierra la selección.
  } # Cierra la selección.
`); // Cierra el documento GraphQL.

// Un pedido.
export const ORDER_QUERY = graphql(`
  query Order($id: ID!) { # Consulta Order con sus variables.
    order(id: $id) { # Campo order y los subcampos que pedimos.
      ...OrderFields # Incluye los campos del fragmento OrderFields.
    } # Cierra la selección.
  } # Cierra la selección.
`); // Cierra el documento GraphQL.

// Crear un pedido.
export const CREATE_ORDER_MUTATION = graphql(`
  mutation CreateOrder($input: CreateOrderInput!) { # Mutación CreateOrder con sus variables.
    createOrder(input: $input) { # Campo createOrder y los subcampos que pedimos.
      ...OrderFields # Incluye los campos del fragmento OrderFields.
    } # Cierra la selección.
  } # Cierra la selección.
`); // Cierra el documento GraphQL.

// Cambiar el estado de un pedido.
export const UPDATE_ORDER_STATUS_MUTATION = graphql(`
  mutation UpdateOrderStatus($input: UpdateOrderStatusInput!) { # Mutación UpdateOrderStatus con sus variables.
    updateOrderStatus(input: $input) { # Campo updateOrderStatus y los subcampos que pedimos.
      ...OrderFields # Incluye los campos del fragmento OrderFields.
    } # Cierra la selección.
  } # Cierra la selección.
`); // Cierra el documento GraphQL.
