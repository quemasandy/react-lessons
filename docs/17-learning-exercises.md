# 17 · Ejercicios con criterios de aceptación

La práctica deliberada consiste en cambiar una restricción, predecir sus consecuencias y buscar evidencia que pueda refutar la predicción. Úsala para pasar de reconocer una API a poder diseñar con ella. Si un ejercicio abarca demasiado, separa primero la regla pura y pruébala. Evita comenzar copiando la solución de otra funcionalidad.

## Nivel básico

### 1. Peso en la ficha

Lee [`features/product/Details.tsx`](../web/src/features/product/Details.tsx) y [`features/product/model.ts`](../web/src/features/product/model.ts). Muestra gramos totales junto al importe. Dos bolsas de 500 g deben dar 1000 g. Elige otra presentación y observa el reinicio. Resuélvelo sin una variable de estado adicional para el peso.

### 2. Etiqueta de inventario

En [`features/catalog/CoffeeCard.tsx`](../web/src/features/catalog/CoffeeCard.tsx) representa agotado, pocas unidades y disponible. Define explícitamente los límites 0, 1, 5 y 6. Comprueba que se entiende con lector de pantalla y sin depender solo del color.

### 3. Instantáneas

En [`features/learning/Snapshot.tsx`](../web/src/features/learning/Snapshot.tsx) añade una acción que encole un incremento, un reemplazo por 7 y otro incremento. Escribe el resultado antes de ejecutar. Crea una prueba que lo verifique con un solo clic y repite tras cambiar de lote.

### 4. Composición

Revisa [`features/cart/Summary.tsx`](../web/src/features/cart/Summary.tsx). Inserta un mensaje diferente en la bolsa y en el checkout aprovechando children. El componente no debe importar rutas ni consultar el navegador. Compara los resultados con el tema oscuro.

## Nivel intermedio

### 5. Solo disponibles

Implementa un filtro de stock desde [`features/catalog/filters.ts`](../web/src/features/catalog/filters.ts) hasta [`features/catalog/Catalog.tsx`](../web/src/features/catalog/Catalog.tsx). Comprueba compartir URL, recargar, navegar atrás, paginar e introducir un parámetro inválido. El filtro debe aplicarse antes de contar y paginar.

### 6. Envío simulado

Modifica [`features/cart/pricing.ts`](../web/src/features/cart/pricing.ts). Introduce una zona de envío adicional. Prueba los límites justo por debajo y por encima del mínimo de envío gratuito. Tanto el resumen como la API deben calcular el mismo importe en centavos.

### 7. Mensaje de regalo

Parte de [`features/checkout/schema.ts`](../web/src/features/checkout/schema.ts) y [`features/checkout/CheckoutPage.tsx`](../web/src/features/checkout/CheckoutPage.tsx). Valida el mensaje solo si se solicita regalo. Cambia de paso y vuelve. Comprueba que la edición se conserva, cancelarla elimina la obligación y el error está asociado al campo correcto.

### 8. Segundo reloj

Extrae el intervalo en [`features/learning/Effects.tsx`](../web/src/features/learning/Effects.tsx). Monta dos consumidores que puedan tener velocidades distintas. Desmonta uno, usa temporizadores falsos y demuestra que el otro mantiene exactamente un intervalo.

## Nivel avanzado

### 9. Actualizaciones en paralelo

Estudia [`features/admin/Dashboard.tsx`](../web/src/features/admin/Dashboard.tsx). Permite modificar dos pedidos a la vez y simula el rechazo de uno. Antes de activar la concurrencia diseña una estrategia para revertir solo el registro fallido. Verifica que la siguiente lectura conserva el éxito del otro pedido.

### 10. Calidad de datos tras una edición

Usa [`features/admin/ProductEditor.tsx`](../web/src/features/admin/ProductEditor.tsx) y [`mocks/handlers.ts`](../web/src/mocks/handlers.ts). Conserva dos líneas de un producto, cambia el inventario a una cantidad insuficiente y abre la bolsa. Escribe una prueba que impida comprar hasta corregir la cantidad. Repite con un producto eliminado.

### 11. Medición reproducible

En [`features/learning/Concurrent.tsx`](../web/src/features/learning/Concurrent.tsx) registra un perfil con las mismas entradas en ambas variantes. Separa coste de filtrado, renderizado y red. Tu informe debe incluir tamaño, navegador, build y una explicación del ruido observado. Un tiempo aislado no basta para decidir.

### 12. Recuperación accesible

Parte de [`features/learning/Boundary.tsx`](../web/src/features/learning/Boundary.tsx) y [`components/ui/dialog.tsx`](../web/src/components/ui/dialog.tsx). Haz que la apertura perezosa pueda fallar, recupera solo la ficha y conserva el foco de teclado. Verifica también Escape, restauración del foco y preferencia de movimiento reducido.

## Autoevaluación de entrevista

Para cada ejercicio explica qué dato tiene autoridad, qué dispara el cambio, qué hace React durante render, qué llega al DOM y qué observaría una prueba. Luego responde «¿qué simplificarías si desapareciera este requisito?». Contrasta tus decisiones con las [preguntas](13-react-interview-questions.md) y el [registro de arquitectura](16-architecture-decisions.md).
