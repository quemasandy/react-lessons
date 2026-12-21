# 05 · Propiedad, alcance y duración

El propietario de un dato define quién puede cambiarlo, cuánto dura y qué representa. Separar responsabilidades evita copias divergentes. Dos valores iguales pueden representar hechos distintos, como el precio actual del café y el precio de una venta pasada.

```mermaid
flowchart TD
  Dato{¿Se deduce de otras entradas?} -->|Sí| Calculo[Derivarlo durante render]
  Dato -->|No| Fuente{¿Quién lo modifica?}
  Fuente -->|Servicio| Query[TanStack Query]
  Fuente -->|Navegación| URL[Router y URL]
  Fuente -->|Formulario| Form[TanStack Form]
  Fuente -->|Componente| Cerca{¿Quién lo consume?}
  Cerca -->|Uno| Local[Estado local]
  Cerca -->|Hermanos| Padre[Ancestro común]
  Cerca -->|Preferencia amplia| Tema[Context]
  Cerca -->|Muchos lectores parciales| Store[Zustand]
  Store --> Disco[Persistir solo cuando sea necesario]
```

La persistencia es una decisión adicional. La sesión es una consulta, aunque MSW use almacenamiento local. El tema se comparte por contexto y se recuerda al recargar. El texto de un campo en edición no se persiste. El carrito guarda intenciones de compra por variante. Las descripciones y existencias actuales vienen de Query.

## Qué ocurre al añadir un café

```mermaid
sequenceDiagram
 participant O as Options
 participant S as Zustand
 participant C as Cart
 participant Q as Query
 participant M as MSW
 O->>S: add con id, peso, molienda, cantidad
 S->>S: combinar por lineKey y persistir
 C->>S: leer líneas y cupón
 C->>Q: pedir productos vigentes
 C->>C: calcular quote
 C->>M: checkout con líneas y total esperado
 M->>M: validar stock y recalcular
 alt compra aceptada
 M-->>C: pedido histórico
 C->>S: limpiar bolsa
 C->>Q: invalidar productos, catálogo y pedidos
 else rechazo
 M-->>C: error recuperable
 end
```

En `Favorite` se selecciona un booleano. Si guardas otro café el valor de esa tarjeta puede seguir siendo idéntico. Context resulta cómodo para un cambio amplio y poco frecuente como el tema. Guardar el catálogo completo en un contexto o en Zustand añadiría una segunda política de caducidad.

**Lectura.** [`features/cart/store.ts`](../web/src/features/cart/store.ts), [`features/cart/pricing.ts`](../web/src/features/cart/pricing.ts), [`features/wishlist/Favorite.tsx`](../web/src/features/wishlist/Favorite.tsx), [`app/ThemeProvider.tsx`](../web/src/app/ThemeProvider.tsx) y [estructura del estado](https://react.dev/learn/choosing-the-state-structure).

**Entrevista.** ¿El carrito debería ser local o remoto? Con sincronización entre dispositivos su autoridad pasaría a una API. **Ejercicio.** Guarda dos bolsas de 500 g con distinta molienda. Reduce el stock en administración a tres unidades y regresa. Las dos líneas comparten una restricción y el checkout debe quedar bloqueado.
