# 12 · Arquitectura por funcionalidades

La organización agrupa archivos que se modifican por el mismo motivo. Una nueva molienda afecta al modelo, las opciones, el carrito y las validaciones. Una nueva variante del diálogo afecta a una primitiva compartida. Ubicar ambas en una carpeta global de utilidades dificultaría descubrir esos límites.

```mermaid
flowchart TD
  Entrada[main.tsx] --> Worker[MSW browser]
  Entrada --> App[App y proveedores]
  App --> Rutas[Router]
  Rutas --> Features[Funcionalidades]
  Features --> UI[Componentes compartidos]
  Features --> Store[Estado local, Context y Zustand]
  Features --> Consultas[Query y lib/api]
  Consultas --> HTTP[HTTP con fetch]
  Worker --> HTTP
  HTTP --> Handlers[Handlers]
  Handlers --> DB[(localStorage)]
  Features --> Reglas[Esquemas y funciones de dominio]
  Handlers --> Reglas
```

## Seguir una sesión

```mermaid
sequenceDiagram
 actor Visitante
 participant R as Router
 participant Q as Query
 participant M as MSW
 Visitante->>R: abrir /admin
 R->>Q: asegurar session
 Q->>M: GET /api/session si falta
 M-->>Q: usuario o null
 alt sin sesión
 R-->>Visitante: /login
 Visitante->>M: POST /api/session desde Login
 M-->>Q: establecer usuario por onSuccess
 else rol cliente
 R-->>Visitante: /account
 else rol admin
 R-->>Visitante: /admin
 end
 Visitante->>M: DELETE /api/session desde Account
 M-->>Q: establecer null y retirar pedidos
```

La sesión es local y falsificable. La protección de rutas en frontend solo organiza la experiencia. Los handlers simulan comprobaciones de rol. El navegador puede modificar tanto los datos como las reglas. En una aplicación real el servicio verificaría identidad y autorización en cada operación, recalcularía importes y resolvería concurrencia e idempotencia con persistencia transaccional.

## Cuándo dividir más

Para un prototipo con una pantalla puede bastar un solo módulo. Aquí hay contratos reutilizados entre catálogo, pedidos y administración. Mantener las reglas puras en módulos pequeños permite probarlas sin render. Evita introducir repositorios, contenedores de inyección y servicios por cada componente si ninguna dependencia pide esa indirección. Si sustituyes el mock por un servicio remoto, mantén estables los contratos HTTP y valida respuestas en el límite. `api<T>` asume hoy la forma de las respuestas propias.

**Lectura.** [`main.tsx`](../web/src/main.tsx), [`routes/router.ts`](../web/src/routes/router.ts), [`features/auth/Login.tsx`](../web/src/features/auth/Login.tsx), [`features/auth/Account.tsx`](../web/src/features/auth/Account.tsx), [`mocks/handlers.ts`](../web/src/mocks/handlers.ts), [`mocks/seed.ts`](../web/src/mocks/seed.ts).

**Entrevista.** ¿Qué pertenece a la vista y qué debe volver a verificar el servicio? Razona sobre el intento de comprar dos veces el último kilo. **Ejercicio.** Dibuja el flujo de edición de un lote y marca qué claves deben invalidarse. Después comprueba la respuesta de la ficha que habías abierto antes del cambio.
