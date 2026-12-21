# 16 · Decisiones y alternativas

Una decisión arquitectónica registra una restricción, una elección y el coste que aceptamos. Revisa estas decisiones cuando cambie el tipo de usuarios, el equipo, la autoridad de los datos o la necesidad de indexación. La cantidad de herramientas de este proyecto responde también a su objetivo formativo.

## Plataforma

| Decisión | Motivo en Latitude Zero | Coste y escenario para reconsiderar |
| --- | --- | --- |
| React 19 con Vite y SPA | Compartir árbol y estado entre tienda y laboratorio, y producir un build estático | Se requiere JavaScript para el contenido principal y fallback de rutas. Evaluaría prerender para páginas editoriales que necesiten HTML inicial indexable |
| TypeScript estricto y Zod | El primero comprueba contratos al editar y el segundo valida entradas externas | Hay dos momentos de validación. Derivar tipos con `z.infer` evita repetir estructuras. Un dominio totalmente interno no necesita parsear cada prop |
| React Compiler con Babel | Preserva un estilo directo y permite estudiar reutilización automática | Añade tiempo de transformación y no optimiza necesariamente cada componente. Para aislar incompatibilidades se puede excluir una función concreta y medir. Usamos el preset documentado para Vite |
| ESLint y Prettier | Señalar usos inválidos de hooks y delegar formato | Añaden configuración. Evita duplicar en ESLint las mismas reglas de formato. La versión actual del plugin de TypeScript limita el compilador a la rama 6.0 |
| Rutas declaradas en código | Ver el árbol, sus guardas y loaders en un archivo estudiable | Si crecieran muchas áreas anidadas, las rutas por archivos y generación de tipos facilitarían la navegación del equipo |

## Dónde viven las decisiones de usuario

| Elección | Razón | Alternativa y coste |
| --- | --- | --- |
| TanStack Router | Tipos entre parámetros, enlaces, loaders y contexto de identidad | Requiere comprender tipos registrados y ciclo de precarga. React Router o enlaces convencionales serían suficientes en navegación simple |
| TanStack Query | Caducidad, deduplicación, precarga, cancelación, errores y mutaciones compartidas | Exige diseñar claves y cuidar invalidación. Para una petición aislada, fetch y cancelación pueden bastar |
| Context | Compartir tema con componentes y portales | Todos los lectores observan cambios del valor. Un árbol pequeño también podría pasar la preferencia por props |
| Zustand con persist | Seleccionar una línea o favorito sin envolver todo en proveedores | Un store de módulo exige reinicio en tests y una política clara de persistencia. Para un único selector es suficiente useState. Para datos remotos conviene Query |
| TanStack Form | Un solo borrador a través de varios pasos y suscripciones selectivas | Los tipos y render props añaden volumen. FormData simplifica el editor que solo lee al guardar. React Hook Form sería otra opción para muchos inputs no controlados |
| Zod en validadores de envío | Reutilizar el esquema en cliente y MSW y asociar reglas cruzadas a rutas | Una validación por cada tecla puede costar más que la interacción. El checkout valida al avanzar. Para restricciones sencillas basta HTML |
| Dinero en centavos y stock por 250 g | Precios redondeados en un lugar y existencias compartidas entre tamaños | Otras monedas o fracciones de peso exigirían reglas explícitas. Para tarifas reales se necesita una autoridad remota |

## Interfaz y pruebas

| Elección | Razón | Límite o alternativa |
| --- | --- | --- |
| Tailwind 4 y CSS propio | Utilidades para distribución y espaciado. Tipografía, paleta y fotografía en hojas del proyecto | Implica dos mecanismos de estilo. Un sistema pequeño podría usar solo CSS Modules |
| shadcn/ui Base Nova sobre Base UI | Código local adaptable en Button, Input y Dialog. La primitiva gestiona comportamiento accesible | Las actualizaciones de componentes copiados requieren revisión local. Para controles básicos basta HTML nativo |
| Lucide y Fontsource | Iconos consistentes y fuentes instaladas localmente | Requieren etiquetas accesibles y presupuestar archivos de fuente. Para una identidad mínima bastan SVG y fuentes del sistema |
| Recharts | Gráfico de barras adaptable a ingresos por día | Tiene un coste de descarga, aislado en administración. Una tabla basta para comparar pocos valores exactos |
| MSW en desarrollo y producción de la demo | Misma frontera HTTP en navegador y pruebas sin servicio externo | Aumenta la carga inicial y requiere service worker. En una tienda real se omitiría el worker de simulación y se usaría una API autenticada |
| Vitest, Testing Library y Playwright | Reglas puras, interacción accesible y navegador real necesitan distintas herramientas | Mantener escenarios reales es más caro. El navegador se reserva para flujos críticos con navegación, almacenamiento y layout |
| Datos locales y acceso sin contraseña | Permiten alternar roles de prueba sin credenciales reales | Cualquiera puede manipularlos. Son inadecuados para secretos, datos personales reales, pagos o autorización |

## Implementaciones y fuentes

Lee [Vite](../web/vite.config.ts), [`routes/router.ts`](../web/src/routes/router.ts), [`lib/api.ts`](../web/src/lib/api.ts), [`features/cart/store.ts`](../web/src/features/cart/store.ts), [`features/checkout/CheckoutPage.tsx`](../web/src/features/checkout/CheckoutPage.tsx), [`components/ui/button.tsx`](../web/src/components/ui/button.tsx), [`components/ui/dialog.tsx`](../web/src/components/ui/dialog.tsx) y [`mocks/handlers.ts`](../web/src/mocks/handlers.ts). Las guías oficiales explican la [integración del compilador](https://react.dev/learn/react-compiler/installation), [shadcn con Base UI](https://ui.shadcn.com/docs/components/base/dialog), [Tailwind para Vite](https://tailwindcss.com/docs/installation/using-vite) y [persistencia de Zustand](https://zustand.docs.pmnd.rs/reference/middlewares/persist). Consulta el [índice](15-react-concept-index.md) para referencias por API.

**Entrevista.** Si tuvieras que quitar dos dependencias para una versión de una sola página, ¿cuáles y qué comportamiento perderías? **Ejercicio.** Escribe una decisión para un carrito remoto con dispositivos simultáneos. Exige un criterio de aceptación verificable y registra también la alternativa rechazada.
