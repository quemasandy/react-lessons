# Notas de aprendizaje

Lo que muestra cada etapa del proyecto y dónde mirarlo en el código.

## Etapa 1: proyecto base y página de planes

- **Una carpeta en `app/` se vuelve ruta.** `src/app/planes/page.tsx` es la
  ruta `/planes`. Los demás archivos de la carpeta (`TarjetaPlan.tsx`,
  `planes.module.css`) no crean rutas: solo `page.tsx` lo hace.
- **Layout vs page.** `src/app/layout.tsx` envuelve todas las páginas y se
  queda montado al navegar; cada `page.tsx` es lo que cambia.
- **Componentes de servidor por defecto.** `src/app/planes/page.tsx` lee los
  planes de `src/data/planes.ts` directamente, sin `useEffect` ni `fetch`.
  Ningún archivo de esta etapa tiene `"use client"`, así que no se envía
  JavaScript de componentes al navegador.
- **`<Link>` en vez de `<a>`.** `src/app/page.tsx` enlaza a `/planes` con
  `next/link`: la navegación es del lado del cliente y precarga la ruta.
- **Dinero en centavos.** `precioMensualCentavos` en `src/data/planes.ts`, y
  `Intl.NumberFormat` para mostrarlo.

## Cómo correrlo

```bash
npm install
npm run dev
# abre http://localhost:3000
```
