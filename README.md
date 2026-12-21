# Latitude Zero Coffee

*From the middle of the world.*

Una tienda de café ecuatoriano y un laboratorio de React 19 en la misma aplicación. La tienda está en inglés. El laboratorio, los comentarios didácticos y las guías están en español. Empieza por la [ruta de aprendizaje](docs/00-learning-roadmap.md), consulta el [índice de conceptos](docs/15-react-concept-index.md) o practica con las [preguntas de entrevista](docs/13-react-interview-questions.md).

## Ejecutar localmente

Entorno utilizado con Node 24.19 y npm 11.17. Desde la raíz del repositorio ejecuta lo siguiente.

```sh
cd web
npm ci
npm run dev
```

Abre la dirección local que imprime Vite y visita `/learning`. Para ver la tienda en una compilación optimizada, ejecuta `npm run build` y luego `npm run preview`. MSW necesita un contexto seguro como localhost o HTTPS, registro de service workers y almacenamiento del navegador. Cada origen, incluido el puerto, tiene datos independientes. Si tu entorno no entrega eventos de cambios de archivos, puedes arrancar con `VITE_USE_POLLING=1 npm run dev`.

## Un recorrido de quince minutos

1. Pulsa **Shop coffee**, filtra por Loja, alterna la vista y recarga. Compara la URL con las peticiones a `/api/catalog`.
2. Guarda Alto Loja en favoritos. Elige 500 g y Espresso, compra dos bolsas y aplica `ZERO10`. El subtotal de $88 se convierte en $79,20 con envío estándar gratuito. El envío exprés deja el total en $97,20.
3. Desde el icono de cuenta elige **Continue as customer**. Vuelve a la bolsa y usa datos ficticios. Prueba un código postal incorrecto en Estados Unidos. En el último paso rechaza el pago y luego apruébalo. Revisa el historial.
4. Cierra sesión en `/account`. Entra con **Continue as admin**. En `/admin` cambia el stock, crea un lote y actualiza un pedido. Observa cómo se recalculan los gráficos.
5. En `/learning` prueba **fetch y TanStack Query**. Abre el simulador de red, aumenta la latencia y programa un fallo. Vuelve a montar los ejemplos. La siguiente llamada a la API, incluida una precarga, consume el fallo.

## Límites de la simulación

**Usa exclusivamente información de prueba.** Las cuentas y las rutas protegidas en el frontend son una simulación sin garantías de seguridad. Cualquier visitante puede entrar con el correo de una cuenta local, elegir el rol administrador de demostración o editar el almacenamiento. El registro crea clientes. Los correos de ejemplo son `customer@example.test` y `admin@example.test`. No hay contraseñas. Un pedido de invitado queda sin propietario aunque el correo coincida con una cuenta.

Todos los precios, reglas de envío, productores, fotografías generadas, existencias y ventas son demostrativos. No se realizan pagos, envíos ni suscripciones externas. Cada lote admite tres tamaños y cuatro moliendas. El kilo tiene un 10 % de descuento por volumen. El cupón aplica otro 10 % al subtotal y el envío estándar es gratuito desde $60 antes del cupón. Los cambios de estado de un pedido cancelado afectan las métricas, sin simular reintegros o devoluciones al inventario.

La base local de MSW persiste perfiles, direcciones, pedidos, sesión, inventario y lista de correo. El tema, los favoritos y la bolsa se guardan por navegador, compartidos entre las cuentas de la demo. El borrador del checkout vive en memoria. No hay transacciones entre pestañas ni sincronización remota. Para empezar de cero usa un perfil de navegador limpio. Si decides descartar la demo, elimina solo las entradas de Local Storage que empiezan por `latitude-` en este origen y recarga.

## Arquitectura y versiones

La entrada [main.tsx](web/src/main.tsx) espera al worker. [App.tsx](web/src/App.tsx) compone el tema, la caché y el router. Las [rutas](web/src/routes/router.ts) deciden qué cargar. Los módulos de [negocio](web/src/features/) deciden qué mostrar. [MSW](web/src/mocks/handlers.ts) responde a los mismos contratos en desarrollo, preview y pruebas.

| Área | Versiones instaladas |
| --- | --- |
| Interfaz | React y React DOM 19.3.1, TypeScript 6.0.3 estricto, Vite 8.4.4, React Compiler 1.0.0 vía Babel |
| Datos | TanStack Router 1.171.0, Query 5.108.9, Form 1.33.6, Zustand 5.1.0, Zod 4.6.7, MSW 3.0.12 |
| Diseño | Tailwind CSS 4.3.5, shadcn/ui Base Nova adaptado, Base UI 1.10.0, Lucide React 1.94.0, Recharts 3.11.3 |
| Calidad | Vitest 5.1.2, Testing Library React 16.3.3, Playwright 1.66.1, ESLint 10.17.0, Prettier 3.10.3 |

El [lockfile](web/package-lock.json) fija las versiones reproducibles. TypeScript 6.0.3 respeta el rango de compatibilidad de typescript-eslint 8.76.0. Consulta las [decisiones y alternativas](docs/16-architecture-decisions.md) y los [recursos visuales](docs/assets.md).

## Verificaciones

Todos los comandos parten de `web/`. Instala el navegador de prueba una vez con `npx playwright install chromium --only-shell`.

| Comando | Comprobación |
| --- | --- |
| `npm run typecheck` | Código, configuración y escenarios E2E |
| `npm run lint` | ESLint, reglas de hooks y Fast Refresh |
| `npm run format:check` | Prettier. `npm run format` aplica los cambios |
| `npm run test:unit` | Funciones, componentes y hooks |
| `npm run test:integration` | Formularios y contratos con MSW |
| `npm test` | Ambas suites de Vitest |
| `npm run test:e2e` | Playwright inicia su propio Vite en el puerto 4196 |
| `npm run build` | TypeScript y compilación de producción |
| `E2E_PREVIEW=1 npm run test:e2e` | Navegación contra el último build |

`VITE_LATENCY_MS` ajusta la espera inicial de MSW (170 ms, rango de 0 a 3000). La preferencia del laboratorio tiene prioridad. El script `public/mockServiceWorker.js` se genera con `npx msw init public --save` al actualizar MSW.

## Cómo leer el proyecto

Sigue los [diez primeros archivos](docs/00-learning-roadmap.md#diez-archivos-en-orden). Usa la tienda para estudiar decisiones habituales y el laboratorio para comparar alternativas aisladas. Evita usar la simulación de identidad o las tarifas de ejemplo en producción. Una buena pregunta inicial de entrevista es «¿qué se rompería si guardara el total en el store?». Compruébalo cambiando el precio desde administración con una bolsa ya preparada.
