# 08 · Formularios con varias fases

El borrador de una compra combina valores, errores y progreso. TanStack Form conserva los datos editables y permite observar solo la parte relevante. El número de paso pertenece a React. El resumen se calcula con los datos vigentes del carrito y el método de envío.

## Sigue un envío de principio a fin

- **Contacto**. El valor inicial puede proceder del perfil. A partir de ahí pertenece al borrador. Zod comprueba nombre y correo.
- **Dirección**. `superRefine` recibe el objeto completo. Estados Unidos y Canadá requieren región. Estados Unidos también exige un ZIP con formato válido. Se contemplan excepciones de código postal para Hong Kong y Emiratos. Las reglas son simplificaciones didácticas.
- **Envío**. Una suscripción al método alimenta `quote`. Cambiar el método afecta al total en ese render.
- **Revisión**. Cada envío de formulario avanza o crea la mutación. `expectedTotal` permite detectar cambios de precio. El handler de MSW valida de nuevo el objeto completo.
- **Confirmación**. El resultado de la mutación conserva el pedido. Si se rechaza el pago de prueba, los campos y la bolsa siguen disponibles.

La instancia de `useForm` vive por encima de los campos condicionales. Remontarla con una clave por paso destruiría las ediciones. La función de validación convierte las rutas de cada problema, como `province`, en nombres de campo como `address.province`. La respuesta del servicio se comunica como alerta del formulario.

## Elegir el control

Un valor controlado ayuda cuando otra parte debe reaccionar mientras se escribe. Para un formulario de administración que solo necesita el valor al guardar basta `FormData` y `defaultValue`. En el laboratorio compara los dos con `/learning?lesson=Owners`. Evita cambiar un input de `undefined` a una cadena a mitad de su vida o mantener en paralelo otra copia de todos los campos.

**Lectura.** [`features/checkout/CheckoutPage.tsx`](../web/src/features/checkout/CheckoutPage.tsx), [`features/checkout/schema.ts`](../web/src/features/checkout/schema.ts), [`features/admin/ProductEditor.tsx`](../web/src/features/admin/ProductEditor.tsx), [validación de Form](https://tanstack.com/form/latest/docs/framework/react/guides/validation) y [Zod](https://zod.dev/basics).

**Entrevista.** ¿Cómo asociarías un error remoto a un campo sin perder el resto? Describe la ruta del error y su duración. **Ejercicio.** Introduce una casilla de regalo y un mensaje obligatorio solo cuando esté activa. Cubre ambos casos en las pruebas y revisa el payload al volver atrás.
