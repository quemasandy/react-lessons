/* eslint-disable */
import * as types from './graphql';
import type { TypedDocumentNode as DocumentNode } from '@graphql-typed-document-node/core';

/**
 * Map of all GraphQL operations in the project.
 *
 * This map has several performance disadvantages:
 * 1. It is not tree-shakeable, so it will include all operations in the project.
 * 2. It is not minifiable, so the string of a GraphQL query will be multiple times inside the bundle.
 * 3. It does not support dead code elimination, so it will add unused operations.
 *
 * Therefore it is highly recommended to use the babel or swc plugin for production.
 * Learn more about it here: https://the-guild.dev/graphql/codegen/plugins/presets/preset-client#reducing-bundle-size
 */
type Documents = {
    "\n  fragment ProductFields on Product { # Fragmento: campos reutilizables de Product.\n    id # Campo id.\n    name # Campo name.\n    description # Campo description.\n    category # Campo category.\n    priceCents # Campo priceCents.\n    stock # Campo stock.\n    inStock # Campo inStock.\n    imageUrl # Campo imageUrl.\n  } # Cierra la selección.\n": typeof types.ProductFieldsFragmentDoc,
    "\n  query Products($filter: ProductFilter, $first: Int!, $after: String) { # Consulta Products con sus variables.\n    products(filter: $filter, first: $first, after: $after) { # Campo products y los subcampos que pedimos.\n      totalCount # Campo totalCount.\n      pageInfo { # Campo pageInfo y los subcampos que pedimos.\n        hasNextPage # Campo hasNextPage.\n        endCursor # Campo endCursor.\n      } # Cierra la selección.\n      edges { # Campo edges y los subcampos que pedimos.\n        cursor # Campo cursor.\n        node { # Campo node y los subcampos que pedimos.\n          ...ProductFields # Incluye los campos del fragmento ProductFields.\n        } # Cierra la selección.\n      } # Cierra la selección.\n    } # Cierra la selección.\n  } # Cierra la selección.\n": typeof types.ProductsDocument,
    "\n  query Categories { # Consulta Categories, sin variables.\n    categories # Campo categories.\n  } # Cierra la selección.\n": typeof types.CategoriesDocument,
    "\n  fragment OrderFields on Order { # Fragmento: campos reutilizables de Order.\n    id # Campo id.\n    status # Campo status.\n    customerName # Campo customerName.\n    customerEmail # Campo customerEmail.\n    totalCents # Campo totalCents.\n    createdAt # Campo createdAt.\n    updatedAt # Campo updatedAt.\n    allowedTransitions # Campo allowedTransitions.\n    items { # Campo items y los subcampos que pedimos.\n      id # Campo id.\n      quantity # Campo quantity.\n      unitPriceCents # Campo unitPriceCents.\n      subtotalCents # Campo subtotalCents.\n      product { # Campo product y los subcampos que pedimos.\n        id # Campo id.\n        name # Campo name.\n        stock # Campo stock.\n        inStock # Campo inStock.\n      } # Cierra la selección.\n    } # Cierra la selección.\n  } # Cierra la selección.\n": typeof types.OrderFieldsFragmentDoc,
    "\n  query Orders($status: OrderStatus) { # Consulta Orders con sus variables.\n    orders(status: $status) { # Campo orders y los subcampos que pedimos.\n      ...OrderFields # Incluye los campos del fragmento OrderFields.\n    } # Cierra la selección.\n  } # Cierra la selección.\n": typeof types.OrdersDocument,
    "\n  query Order($id: ID!) { # Consulta Order con sus variables.\n    order(id: $id) { # Campo order y los subcampos que pedimos.\n      ...OrderFields # Incluye los campos del fragmento OrderFields.\n    } # Cierra la selección.\n  } # Cierra la selección.\n": typeof types.OrderDocument,
    "\n  mutation CreateOrder($input: CreateOrderInput!) { # Mutación CreateOrder con sus variables.\n    createOrder(input: $input) { # Campo createOrder y los subcampos que pedimos.\n      ...OrderFields # Incluye los campos del fragmento OrderFields.\n    } # Cierra la selección.\n  } # Cierra la selección.\n": typeof types.CreateOrderDocument,
    "\n  mutation UpdateOrderStatus($input: UpdateOrderStatusInput!) { # Mutación UpdateOrderStatus con sus variables.\n    updateOrderStatus(input: $input) { # Campo updateOrderStatus y los subcampos que pedimos.\n      ...OrderFields # Incluye los campos del fragmento OrderFields.\n    } # Cierra la selección.\n  } # Cierra la selección.\n": typeof types.UpdateOrderStatusDocument,
};
const documents: Documents = {
    "\n  fragment ProductFields on Product { # Fragmento: campos reutilizables de Product.\n    id # Campo id.\n    name # Campo name.\n    description # Campo description.\n    category # Campo category.\n    priceCents # Campo priceCents.\n    stock # Campo stock.\n    inStock # Campo inStock.\n    imageUrl # Campo imageUrl.\n  } # Cierra la selección.\n": types.ProductFieldsFragmentDoc,
    "\n  query Products($filter: ProductFilter, $first: Int!, $after: String) { # Consulta Products con sus variables.\n    products(filter: $filter, first: $first, after: $after) { # Campo products y los subcampos que pedimos.\n      totalCount # Campo totalCount.\n      pageInfo { # Campo pageInfo y los subcampos que pedimos.\n        hasNextPage # Campo hasNextPage.\n        endCursor # Campo endCursor.\n      } # Cierra la selección.\n      edges { # Campo edges y los subcampos que pedimos.\n        cursor # Campo cursor.\n        node { # Campo node y los subcampos que pedimos.\n          ...ProductFields # Incluye los campos del fragmento ProductFields.\n        } # Cierra la selección.\n      } # Cierra la selección.\n    } # Cierra la selección.\n  } # Cierra la selección.\n": types.ProductsDocument,
    "\n  query Categories { # Consulta Categories, sin variables.\n    categories # Campo categories.\n  } # Cierra la selección.\n": types.CategoriesDocument,
    "\n  fragment OrderFields on Order { # Fragmento: campos reutilizables de Order.\n    id # Campo id.\n    status # Campo status.\n    customerName # Campo customerName.\n    customerEmail # Campo customerEmail.\n    totalCents # Campo totalCents.\n    createdAt # Campo createdAt.\n    updatedAt # Campo updatedAt.\n    allowedTransitions # Campo allowedTransitions.\n    items { # Campo items y los subcampos que pedimos.\n      id # Campo id.\n      quantity # Campo quantity.\n      unitPriceCents # Campo unitPriceCents.\n      subtotalCents # Campo subtotalCents.\n      product { # Campo product y los subcampos que pedimos.\n        id # Campo id.\n        name # Campo name.\n        stock # Campo stock.\n        inStock # Campo inStock.\n      } # Cierra la selección.\n    } # Cierra la selección.\n  } # Cierra la selección.\n": types.OrderFieldsFragmentDoc,
    "\n  query Orders($status: OrderStatus) { # Consulta Orders con sus variables.\n    orders(status: $status) { # Campo orders y los subcampos que pedimos.\n      ...OrderFields # Incluye los campos del fragmento OrderFields.\n    } # Cierra la selección.\n  } # Cierra la selección.\n": types.OrdersDocument,
    "\n  query Order($id: ID!) { # Consulta Order con sus variables.\n    order(id: $id) { # Campo order y los subcampos que pedimos.\n      ...OrderFields # Incluye los campos del fragmento OrderFields.\n    } # Cierra la selección.\n  } # Cierra la selección.\n": types.OrderDocument,
    "\n  mutation CreateOrder($input: CreateOrderInput!) { # Mutación CreateOrder con sus variables.\n    createOrder(input: $input) { # Campo createOrder y los subcampos que pedimos.\n      ...OrderFields # Incluye los campos del fragmento OrderFields.\n    } # Cierra la selección.\n  } # Cierra la selección.\n": types.CreateOrderDocument,
    "\n  mutation UpdateOrderStatus($input: UpdateOrderStatusInput!) { # Mutación UpdateOrderStatus con sus variables.\n    updateOrderStatus(input: $input) { # Campo updateOrderStatus y los subcampos que pedimos.\n      ...OrderFields # Incluye los campos del fragmento OrderFields.\n    } # Cierra la selección.\n  } # Cierra la selección.\n": types.UpdateOrderStatusDocument,
};

/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 *
 *
 * @example
 * ```ts
 * const query = graphql(`query GetUser($id: ID!) { user(id: $id) { name } }`);
 * ```
 *
 * The query argument is unknown!
 * Please regenerate the types.
 */
export function graphql(source: string): unknown;

/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  fragment ProductFields on Product { # Fragmento: campos reutilizables de Product.\n    id # Campo id.\n    name # Campo name.\n    description # Campo description.\n    category # Campo category.\n    priceCents # Campo priceCents.\n    stock # Campo stock.\n    inStock # Campo inStock.\n    imageUrl # Campo imageUrl.\n  } # Cierra la selección.\n"): (typeof documents)["\n  fragment ProductFields on Product { # Fragmento: campos reutilizables de Product.\n    id # Campo id.\n    name # Campo name.\n    description # Campo description.\n    category # Campo category.\n    priceCents # Campo priceCents.\n    stock # Campo stock.\n    inStock # Campo inStock.\n    imageUrl # Campo imageUrl.\n  } # Cierra la selección.\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query Products($filter: ProductFilter, $first: Int!, $after: String) { # Consulta Products con sus variables.\n    products(filter: $filter, first: $first, after: $after) { # Campo products y los subcampos que pedimos.\n      totalCount # Campo totalCount.\n      pageInfo { # Campo pageInfo y los subcampos que pedimos.\n        hasNextPage # Campo hasNextPage.\n        endCursor # Campo endCursor.\n      } # Cierra la selección.\n      edges { # Campo edges y los subcampos que pedimos.\n        cursor # Campo cursor.\n        node { # Campo node y los subcampos que pedimos.\n          ...ProductFields # Incluye los campos del fragmento ProductFields.\n        } # Cierra la selección.\n      } # Cierra la selección.\n    } # Cierra la selección.\n  } # Cierra la selección.\n"): (typeof documents)["\n  query Products($filter: ProductFilter, $first: Int!, $after: String) { # Consulta Products con sus variables.\n    products(filter: $filter, first: $first, after: $after) { # Campo products y los subcampos que pedimos.\n      totalCount # Campo totalCount.\n      pageInfo { # Campo pageInfo y los subcampos que pedimos.\n        hasNextPage # Campo hasNextPage.\n        endCursor # Campo endCursor.\n      } # Cierra la selección.\n      edges { # Campo edges y los subcampos que pedimos.\n        cursor # Campo cursor.\n        node { # Campo node y los subcampos que pedimos.\n          ...ProductFields # Incluye los campos del fragmento ProductFields.\n        } # Cierra la selección.\n      } # Cierra la selección.\n    } # Cierra la selección.\n  } # Cierra la selección.\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query Categories { # Consulta Categories, sin variables.\n    categories # Campo categories.\n  } # Cierra la selección.\n"): (typeof documents)["\n  query Categories { # Consulta Categories, sin variables.\n    categories # Campo categories.\n  } # Cierra la selección.\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  fragment OrderFields on Order { # Fragmento: campos reutilizables de Order.\n    id # Campo id.\n    status # Campo status.\n    customerName # Campo customerName.\n    customerEmail # Campo customerEmail.\n    totalCents # Campo totalCents.\n    createdAt # Campo createdAt.\n    updatedAt # Campo updatedAt.\n    allowedTransitions # Campo allowedTransitions.\n    items { # Campo items y los subcampos que pedimos.\n      id # Campo id.\n      quantity # Campo quantity.\n      unitPriceCents # Campo unitPriceCents.\n      subtotalCents # Campo subtotalCents.\n      product { # Campo product y los subcampos que pedimos.\n        id # Campo id.\n        name # Campo name.\n        stock # Campo stock.\n        inStock # Campo inStock.\n      } # Cierra la selección.\n    } # Cierra la selección.\n  } # Cierra la selección.\n"): (typeof documents)["\n  fragment OrderFields on Order { # Fragmento: campos reutilizables de Order.\n    id # Campo id.\n    status # Campo status.\n    customerName # Campo customerName.\n    customerEmail # Campo customerEmail.\n    totalCents # Campo totalCents.\n    createdAt # Campo createdAt.\n    updatedAt # Campo updatedAt.\n    allowedTransitions # Campo allowedTransitions.\n    items { # Campo items y los subcampos que pedimos.\n      id # Campo id.\n      quantity # Campo quantity.\n      unitPriceCents # Campo unitPriceCents.\n      subtotalCents # Campo subtotalCents.\n      product { # Campo product y los subcampos que pedimos.\n        id # Campo id.\n        name # Campo name.\n        stock # Campo stock.\n        inStock # Campo inStock.\n      } # Cierra la selección.\n    } # Cierra la selección.\n  } # Cierra la selección.\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query Orders($status: OrderStatus) { # Consulta Orders con sus variables.\n    orders(status: $status) { # Campo orders y los subcampos que pedimos.\n      ...OrderFields # Incluye los campos del fragmento OrderFields.\n    } # Cierra la selección.\n  } # Cierra la selección.\n"): (typeof documents)["\n  query Orders($status: OrderStatus) { # Consulta Orders con sus variables.\n    orders(status: $status) { # Campo orders y los subcampos que pedimos.\n      ...OrderFields # Incluye los campos del fragmento OrderFields.\n    } # Cierra la selección.\n  } # Cierra la selección.\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query Order($id: ID!) { # Consulta Order con sus variables.\n    order(id: $id) { # Campo order y los subcampos que pedimos.\n      ...OrderFields # Incluye los campos del fragmento OrderFields.\n    } # Cierra la selección.\n  } # Cierra la selección.\n"): (typeof documents)["\n  query Order($id: ID!) { # Consulta Order con sus variables.\n    order(id: $id) { # Campo order y los subcampos que pedimos.\n      ...OrderFields # Incluye los campos del fragmento OrderFields.\n    } # Cierra la selección.\n  } # Cierra la selección.\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation CreateOrder($input: CreateOrderInput!) { # Mutación CreateOrder con sus variables.\n    createOrder(input: $input) { # Campo createOrder y los subcampos que pedimos.\n      ...OrderFields # Incluye los campos del fragmento OrderFields.\n    } # Cierra la selección.\n  } # Cierra la selección.\n"): (typeof documents)["\n  mutation CreateOrder($input: CreateOrderInput!) { # Mutación CreateOrder con sus variables.\n    createOrder(input: $input) { # Campo createOrder y los subcampos que pedimos.\n      ...OrderFields # Incluye los campos del fragmento OrderFields.\n    } # Cierra la selección.\n  } # Cierra la selección.\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation UpdateOrderStatus($input: UpdateOrderStatusInput!) { # Mutación UpdateOrderStatus con sus variables.\n    updateOrderStatus(input: $input) { # Campo updateOrderStatus y los subcampos que pedimos.\n      ...OrderFields # Incluye los campos del fragmento OrderFields.\n    } # Cierra la selección.\n  } # Cierra la selección.\n"): (typeof documents)["\n  mutation UpdateOrderStatus($input: UpdateOrderStatusInput!) { # Mutación UpdateOrderStatus con sus variables.\n    updateOrderStatus(input: $input) { # Campo updateOrderStatus y los subcampos que pedimos.\n      ...OrderFields # Incluye los campos del fragmento OrderFields.\n    } # Cierra la selección.\n  } # Cierra la selección.\n"];

export function graphql(source: string) {
  return (documents as any)[source] ?? {};
}

export type DocumentType<TDocumentNode extends DocumentNode<any, any>> = TDocumentNode extends DocumentNode<  infer TType,  any>  ? TType  : never;