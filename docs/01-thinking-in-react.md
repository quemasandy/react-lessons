# 01 · Pensar en React

Una vista es una función de sus entradas actuales. En esta tienda las entradas incluyen el resultado de una consulta, el estado del navegador y las decisiones que aún puede modificar la persona. Diseñar una pantalla empieza por separar esas categorías. Si una cifra se deduce de otras, guardarla crea un segundo dato que puede contradecir al primero.

## De una maqueta al estado mínimo

Toma la ficha de Alto Loja. Dibuja datos estáticos con un producto de ejemplo. Divide la pantalla en galería, detalles y opciones. Añade interacción solo después de decidir quién consume cada dato.

| Dato | Responsable | Motivo |
| --- | --- | --- |
| Imagen seleccionada | Gallery | Solo cambia la foto grande |
| Peso y cantidad | Options | Cambian el precio, los límites y el botón |
| Stock del lote | Query | Administración puede modificarlo |
| Unidades disponibles | Función remaining | Requiere el lote y todas sus líneas |
| Subtotal visible | Función priceFor y cantidad | Se recalcula en el mismo render |

```mermaid
flowchart LR
  HTTP[MSW] --> Cache[Query]
  Cache --> Ficha[Details]
  Ficha --> Galeria[Gallery]
  Ficha --> Selector[Options]
  Bolsa[Zustand] --> Selector
  Selector -->|props| Cantidad[Quantity]
  Cantidad -->|onChange| Selector
  Selector -->|clic en añadir| Bolsa
```

El hijo comunica una intención. El padre decide la política. Quantity también se usa en la bolsa, donde el propietario de la cantidad es distinto. Este diseño reduce acoplamiento y permite probar el control con límites artificiales.

## Cuándo aplicar el método

Funciona especialmente bien en interfaces con alternativas y cálculos relacionados. Para un elemento estático basta JSX y CSS. Evita extraer un componente por cada etiqueta o propagar todo al contexto. Una copia tiene sentido cuando representa **otro instante**, por ejemplo el nombre histórico de un lote vendido.

**Lectura.** Sigue `Options` en [`features/product/Details.tsx`](../web/src/features/product/Details.tsx), `Quantity` en [`features/cart/Quantity.tsx`](../web/src/features/cart/Quantity.tsx) y `remaining` en [`features/cart/pricing.ts`](../web/src/features/cart/pricing.ts). Contrasta tu solución con [Thinking in React](https://react.dev/learn/thinking-in-react).

**Entrevista.** ¿Dónde colocarías la molienda si otra sección necesitase previsualizarla? Busca el ancestro común más próximo. **Ejercicio.** Muestra el peso total del selector en gramos sin crear otro estado. Comprueba que dos bolsas de 500 g equivalen a una de un kilo, aunque sus precios difieran.
