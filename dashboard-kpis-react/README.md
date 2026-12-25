# Tablero de KPIs para el CEO y el comité ejecutivo

Un tablero en React con la salud de una empresa SaaS ficticia, **Cóndor Software**, pensado para que el CEO y su equipo vean en una sola pantalla cómo van el dinero, los clientes, la gente y la operación. Todos los datos son simulados: no hay datos de ninguna empresa real.

Es un ejercicio para practicar **visualización de datos en React**: gráficos con Recharts, cálculos y escalas con D3, una tabla con AG Grid y estados de carga, error y vacío bien resueltos.

## Cómo arrancarlo

```bash
# Entra en la aplicación.
cd dashboard-kpis-react/web
# Instala las dependencias exactas de package-lock.json.
npm ci
# Arranca Vite en http://localhost:5173 y recarga al guardar.
npm run dev
```

No necesita backend: la «API» es una función que genera los datos en el navegador y responde con medio segundo de espera, como lo haría un servidor.

### Probar los estados de la pantalla

Añade `?simular=` a la dirección para forzar cada caso:

| Dirección | Qué ves |
| --- | --- |
| `/?simular=lento` | La carga dura 3 segundos: ves el indicador de carga. |
| `/?simular=error` | La API falla: aparece el error con el botón «Reintentar». |
| `/?simular=vacio` | La API responde sin filas: aparece el estado vacío. |

Los filtros también viven en la dirección (`/?periodo=12&mercado=CO`), así que puedes recargar, compartir el enlace o usar el botón Atrás sin perder la vista.

### Comprobaciones

```bash
# Revisa el estilo y errores comunes con oxlint.
npm run lint
# Comprueba los tipos de TypeScript.
npm run typecheck
# Ejecuta las pruebas de Vitest y Testing Library.
npm test
# Compila para producción en dist/.
npm run build
```

GitHub Actions ejecuta las cuatro en cada push que toque esta carpeta (`.github/workflows/dashboard-kpis.yml`).

## Qué hay en la pantalla

1. **Filtros** en una sola fila arriba de todo: período (últimos 3, 6, 12 o 24 meses) y mercado (Ecuador, Colombia, Perú, México o todos). Todo lo de abajo responde a la misma selección.
2. **Qué mirar primero:** los KPI fuera de meta y los que están cerca, para empezar la reunión por ahí.
3. **Tres secciones** (Finanzas, Crecimiento y clientes, Personas y operación). Cada una tiene tarjetas y gráficos.
4. **Tarjetas de KPI:** valor, cambio frente al período anterior de igual duración, meta, situación (con icono y texto, no solo color), minigráfico de tendencia y un desplegable «Cómo se calcula». El ARR es la cifra principal y va más grande.
5. **Gráficos:** MRR por mercado, movimientos del MRR (nuevo, expansión, contracción y churn), caja (con la ronda Serie A marcada cuando cae en el período), burn con su tope, pipeline por etapa, LTV/CAC, churn, encuesta NPS, retención por cohorte, personas por área y SLA de soporte. Cada gráfico tiene un botón «Ver tabla» con los mismos datos.
6. **Comparativa por mercado** con AG Grid: ordenable y con las celdas fuera de meta marcadas.

Los KPI de toda la empresa (caja, burn, runway, personas, rotación y disponibilidad) no cambian con el filtro de mercado; su tarjeta lo avisa con la etiqueta «Toda la empresa».

## Los KPI

Cada KPI se compara con el período anterior de la misma duración. Con 24 meses no hay período anterior completo en los datos y la tarjeta lo dice. La situación frente a la meta tiene tres niveles: **En meta**, **Cerca de la meta** (dentro de un margen de tolerancia) y **Fuera de meta**. Las fórmulas están en `src/features/dashboard/kpis/calculations.ts` y las fichas (textos, metas y tolerancias) en `src/features/dashboard/kpis/definitions.ts`.

### Finanzas

#### ARR (ingreso recurrente anual)

- **Qué es:** Lo que factura la empresa en suscripciones en un año al ritmo actual.
- **Cómo se calcula:** MRR del último mes del período × 12. El MRR es el MRR inicial más nuevo y expansión, menos contracción y churn.
- **Qué decisión informa:** Mide el tamaño del negocio frente a la meta anual que se presentó al directorio.
- **Meta:** ≥ 10 M US$. **Alcance:** cambia con el filtro de mercado.

#### Crecimiento mensual del MRR

- **Qué es:** Cuánto crece el MRR cada mes, en promedio compuesto.
- **Cómo se calcula:** (MRR final ÷ MRR al inicio del período) ^ (1 ÷ meses) − 1.
- **Qué decisión informa:** Si baja de la meta, hay que revisar ventas o retención antes de comprometer más gasto.
- **Meta:** ≥ 3 % mensual. **Alcance:** cambia con el filtro de mercado.

#### Margen bruto

- **Qué es:** Qué parte de cada dólar de ingreso queda después de pagar el costo de servir al cliente.
- **Cómo se calcula:** (Ingresos − costo de servir) ÷ ingresos. Ingresos = suscripción + servicios; el costo incluye nube, soporte e implementación.
- **Qué decisión informa:** Indica si el precio y el costo de infraestructura permiten escalar.
- **Meta:** ≥ 72 %. **Alcance:** cambia con el filtro de mercado.

#### Caja disponible

- **Qué es:** Dinero en bancos al cierre del período.
- **Cómo se calcula:** Caja inicial + ingresos + inversión recibida − todos los gastos, mes a mes.
- **Qué decisión informa:** Junto con el burn, define cuándo hay que levantar capital o recortar.
- **Meta:** sin meta; se lee junto con el burn. **Alcance:** toda la empresa; el filtro de mercado no lo cambia.

#### Burn neto mensual

- **Qué es:** Cuánta caja consume la empresa cada mes.
- **Cómo se calcula:** Promedio del período de (costo de servir + ventas y marketing + ingeniería + administración − ingresos).
- **Qué decisión informa:** Es la palanca directa sobre el runway: contrataciones, campañas y proveedores.
- **Meta:** ≤ 150 000 US$ al mes. **Alcance:** toda la empresa; el filtro de mercado no lo cambia.

#### Runway

- **Qué es:** Meses que la empresa puede operar con la caja actual.
- **Cómo se calcula:** Caja al cierre ÷ burn promedio de los últimos 3 meses. Si no hay burn, la empresa es rentable.
- **Qué decisión informa:** Con menos de 18 meses conviene preparar la próxima ronda o ajustar el plan.
- **Meta:** ≥ 18 meses. **Alcance:** toda la empresa; el filtro de mercado no lo cambia.

### Crecimiento y clientes

#### Cumplimiento de meta de MRR nuevo

- **Qué es:** Qué tanto de la meta de ventas nuevas se logró.
- **Cómo se calcula:** MRR nuevo del período ÷ meta de MRR nuevo del período.
- **Qué decisión informa:** Dice si el plan comercial se está cumpliendo y si la meta es realista.
- **Meta:** ≥ 100 %. **Alcance:** cambia con el filtro de mercado.

#### Cobertura del pipeline

- **Qué es:** Cuántas veces el pipeline abierto cubre la meta del próximo trimestre.
- **Cómo se calcula:** MRR potencial del pipeline abierto al cierre ÷ (meta mensual de MRR nuevo × 3).
- **Qué decisión informa:** Con menos de 3× es probable no llegar a la meta: hay que generar más oportunidades ya.
- **Meta:** ≥ 3×. **Alcance:** cambia con el filtro de mercado.

#### CAC

- **Qué es:** Lo que cuesta conseguir un cliente nuevo.
- **Cómo se calcula:** Gasto de ventas y marketing del período ÷ clientes nuevos del período.
- **Qué decisión informa:** Ayuda a decidir en qué mercado y canal invertir el presupuesto comercial.
- **Meta:** ≤ 2 100 US$. **Alcance:** cambia con el filtro de mercado.

#### LTV / CAC

- **Qué es:** Cuántas veces recupera la empresa lo que gastó en conseguir un cliente durante su vida.
- **Cómo se calcula:** LTV = ingreso promedio por cliente × margen bruto ÷ churn mensual. Luego LTV ÷ CAC.
- **Qué decisión informa:** Por encima de 3× conviene acelerar la inversión comercial; por debajo, frenarla.
- **Meta:** ≥ 3×. **Alcance:** cambia con el filtro de mercado.

#### Churn mensual de clientes

- **Qué es:** Qué porcentaje de clientes cancela cada mes.
- **Cómo se calcula:** Clientes perdidos del período ÷ suma de clientes al inicio de cada mes.
- **Qué decisión informa:** Si sube, el problema está en producto, onboarding o soporte, no en ventas.
- **Meta:** ≤ 2,5 % mensual. **Alcance:** cambia con el filtro de mercado.

#### Retención neta de ingresos (NRR)

- **Qué es:** Cuánto del ingreso de los clientes existentes se conserva en un año, contando ampliaciones.
- **Cómo se calcula:** ((MRR inicial + expansión − contracción − churn) ÷ MRR inicial) del período, llevado a 12 meses.
- **Qué decisión informa:** Sobre 100 % la base de clientes crece sola; debajo, cada venta tapa un hueco.
- **Meta:** ≥ 100 %. **Alcance:** cambia con el filtro de mercado.

#### NPS

- **Qué es:** Qué tanto recomiendan los clientes el producto, de −100 a 100.
- **Cómo se calcula:** % de promotores (9 y 10) − % de detractores (0 a 6) en las encuestas del período.
- **Qué decisión informa:** Anticipa el churn y orienta las prioridades de producto y servicio.
- **Meta:** ≥ 40. **Alcance:** cambia con el filtro de mercado.

### Personas y operación

#### Personas en la empresa

- **Qué es:** Colaboradores activos al cierre del período.
- **Cómo se calcula:** Suma de personas por área en el último mes.
- **Qué decisión informa:** Es el mayor costo: cada contratación debe estar en el plan aprobado.
- **Meta:** sin meta; se compara con el plan de contrataciones. **Alcance:** toda la empresa; el filtro de mercado no lo cambia.

#### Rotación anualizada

- **Qué es:** Qué porcentaje del equipo se iría en un año a este ritmo.
- **Cómo se calcula:** Salidas del período ÷ personas promedio × (12 ÷ meses).
- **Qué decisión informa:** Una rotación alta pone en riesgo el roadmap y cuesta contratar de nuevo.
- **Meta:** ≤ 15 %. **Alcance:** toda la empresa; el filtro de mercado no lo cambia.

#### Tickets dentro del SLA

- **Qué es:** Qué porcentaje de pedidos de soporte se resolvió en el plazo comprometido.
- **Cómo se calcula:** Tickets resueltos en plazo ÷ tickets recibidos en el período.
- **Qué decisión informa:** Mide si soporte da abasto; si baja, hay que reforzar el equipo o el autoservicio.
- **Meta:** ≥ 95 %. **Alcance:** cambia con el filtro de mercado.

#### Disponibilidad de la plataforma

- **Qué es:** Qué porcentaje del tiempo la plataforma estuvo funcionando.
- **Cómo se calcula:** Promedio de la disponibilidad mensual medida por el monitoreo.
- **Qué decisión informa:** Bajo 99,9 % se incumple el contrato con clientes grandes y aumentan los reclamos.
- **Meta:** ≥ 99,9 %. **Alcance:** toda la empresa; el filtro de mercado no lo cambia.

## Cómo son los datos simulados

`src/data/generateMockData.ts` simula 36 meses, de diciembre de 2023 a noviembre de 2026, con un generador aleatorio con semilla: siempre salen los mismos números, así que las pruebas son estables.

- **Mercados:** Ecuador y Colombia operan desde el inicio, Perú abrió en junio de 2024 y México en abril de 2026. Cada uno tiene su precio, su costo de adquisición y su churn.
- **Mes a mes**, cada mercado parte del MRR y los clientes del mes anterior y les suma clientes nuevos y expansión, y les resta contracción y cancelaciones. De ahí salen ingresos, costo de servir, gasto comercial, encuestas NPS, tickets de soporte y pipeline.
- **La empresa** suma ingeniería y administración, recibe una ronda Serie A en marzo de 2025 y lleva la caja mes a mes. También lleva las personas por área, las salidas y la disponibilidad de la plataforma.
- **Cohortes:** los clientes nuevos de cada trimestre cerrado con una curva de retención que pierde más clientes en los primeros tres meses.

La historia que cuentan los números: la empresa crece a buen ritmo y la economía unitaria es sana, pero la retención neta está lejos del 100 % y la rotación del equipo es alta. El runway queda justo sobre la meta, así que el burn importa.

## Qué practicas de React

- **Estado derivado en lugar de estado copiado.** Los filtros salen de la dirección con `useSearchParams` (`useDashboardFilters.ts`) y todo lo que se dibuja se calcula a partir de los datos y los filtros con `useMemo` (`DashboardPage.tsx`). No hay `useEffect` para sincronizar nada.
- **Datos del servidor con TanStack Query** (`useDashboardData.ts`): carga, error con reintento, caché y `placeholderData` para que la pantalla se atenúe en lugar de parpadear.
- **Funciones puras y probadas.** Las fórmulas viven fuera de los componentes (`kpis/calculations.ts`, `kpis/series.ts`) y tienen sus pruebas en `calculations.test.ts`.
- **Componentes reutilizables y genéricos.** `ChartCard<Row>` recibe el gráfico como `children` y las columnas de su tabla alternativa con tipos genéricos de TypeScript. `MonthlyLineChart` sirve para LTV/CAC, churn, SLA y caja.
- **Gráficos con Recharts:** líneas, áreas, barras apiladas con signo, barras horizontales, líneas de meta (`ReferenceLine`) y un tooltip propio.
- **D3 para calcular y React para dibujar:** `Sparkline.tsx` usa `scaleLinear` de `d3-scale` para pasar valores a píxeles y React pinta el SVG. El mapa de calor de cohortes (`CohortHeatmap.tsx`) usa la misma escala para interpolar colores.
- **AG Grid** (`MarketsGrid.tsx`): columnas con formato, orden, reglas de clase por celda y un tema que sigue al modo oscuro.
- **Carga diferida con `React.lazy` y `Suspense`:** AG Grid pesa más de 1 MB y se descarga aparte, solo cuando hace falta.
- **Accesibilidad:** etiquetas conectadas con `useId`, regiones con nombre, `role="alert"` y `role="status"` en los estados, tablas alternativas a cada gráfico y situaciones con icono y texto además del color.
- **Diseño adaptable:** rejillas CSS con `auto-fill` y `minmax`, modo claro y oscuro con variables CSS.
- **Pruebas de componentes** con Testing Library (`KpiCard.test.tsx`, `DashboardPage.test.tsx`): carga, error y reintento, vacío, cambio de filtro y tabla alternativa. La API se sustituye con `vi.mock`.

## Estructura

```text
web/src/
├── data/                     # API simulada, generador de datos y tipos
├── shared/                   # Formatos de números y fechas, meses y caché de consultas
├── test/                     # Configuración de pruebas y render con proveedores
└── features/dashboard/
    ├── DashboardPage.tsx     # Página: filtros, alertas, secciones
    ├── DashboardFilters.tsx  # Barra de filtros
    ├── MarketsGrid.tsx       # Tabla de AG Grid (carga diferida)
    ├── useDashboardData.ts   # TanStack Query
    ├── useDashboardFilters.ts# Filtros en la dirección
    ├── kpis/                 # Fichas, fórmulas, series y formato de los KPI
    ├── components/           # Tarjetas, minigráfico, alertas, estados, tarjeta de gráfico
    └── charts/               # Gráficos de Recharts y mapa de calor
```

## Retos para seguir practicando

1. Agrega un KPI nuevo, por ejemplo el **período de recuperación del CAC** (CAC ÷ ingreso mensual por cliente × margen bruto), con su ficha, su fórmula, su prueba y su tarjeta.
2. Agrega un filtro por **área** que cambie la sección de Personas.
3. Pon un botón **«Exportar CSV»** en la comparativa por mercado usando la API de AG Grid.
4. Reemplaza la API simulada por un endpoint de **NestJS** que devuelva el mismo `DashboardData`, como en el panel de operaciones.
5. Agrega un selector de **período personalizado** (mes inicial y final) y comprueba que la comparación con el período anterior siga funcionando.
