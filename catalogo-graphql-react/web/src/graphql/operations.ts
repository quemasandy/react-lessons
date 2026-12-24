// Todas las operaciones GraphQL del frontend. Codegen lee este archivo y genera sus tipos en src/gql.

// graphql() devuelve un documento tipado: Apollo sabe qué variables pide y qué datos devuelve.
import { graphql } from '../gql';

// Campos de producto que usan varias pantallas.
export const PRODUCT_FIELDS = graphql(`
  fragment ProductFields on Product {
    id
    name
    description
    category
    priceCents
    stock
    inStock
    imageUrl
  }
`);

// Página del catálogo con filtros y cursor.
export const PRODUCTS_QUERY = graphql(`
  query Products($filter: ProductFilter, $first: Int!, $after: String) {
    products(filter: $filter, first: $first, after: $after) {
      totalCount
      pageInfo {
        hasNextPage
        endCursor
      }
      edges {
        cursor
        node {
          ...ProductFields
        }
      }
    }
  }
`);

// Categorías para el filtro.
export const CATEGORIES_QUERY = graphql(`
  query Categories {
    categories
  }
`);

// Campos de pedido que usan la lista, el detalle y las mutaciones.
export const ORDER_FIELDS = graphql(`
  fragment OrderFields on Order {
    id
    status
    customerName
    customerEmail
    totalCents
    createdAt
    updatedAt
    allowedTransitions
    items {
      id
      quantity
      unitPriceCents
      subtotalCents
      product {
        id
        name
        stock
        inStock
      }
    }
  }
`);

// Lista de pedidos.
export const ORDERS_QUERY = graphql(`
  query Orders($status: OrderStatus) {
    orders(status: $status) {
      ...OrderFields
    }
  }
`);

// Un pedido.
export const ORDER_QUERY = graphql(`
  query Order($id: ID!) {
    order(id: $id) {
      ...OrderFields
    }
  }
`);

// Crear un pedido.
export const CREATE_ORDER_MUTATION = graphql(`
  mutation CreateOrder($input: CreateOrderInput!) {
    createOrder(input: $input) {
      ...OrderFields
    }
  }
`);

// Cambiar el estado de un pedido.
export const UPDATE_ORDER_STATUS_MUTATION = graphql(`
  mutation UpdateOrderStatus($input: UpdateOrderStatusInput!) {
    updateOrderStatus(input: $input) {
      ...OrderFields
    }
  }
`);
