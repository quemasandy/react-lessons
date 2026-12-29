# Cómo evitar conflictos entre agentes que trabajan en paralelo

Esta guía explica cómo hacer que varios agentes modifiquen el mismo repositorio sin pisarse el trabajo ni introducir bugs al integrar sus cambios.

Los ejemplos usan un sistema de pagos imaginario y suponen que la rama principal se llama `main`.

## Resumen

| Práctica                                      | Regla                                                                    |
| --------------------------------------------- | ------------------------------------------------------------------------ |
| [Repartir el trabajo](#1-repartir-el-trabajo) | Cada agente toca archivos o módulos distintos                            |
| [Ramas cortas](#2-ramas-cortas)               | Cada rama parte del `main` más reciente y se integra pronto              |
| [Integrar de a una](#3-integrar-de-a-una)     | La siguiente rama se actualiza sobre el nuevo `main` antes de integrarse |
| [Pruebas como filtro](#4-pruebas-como-filtro) | Nada se integra sin pasar todas las pruebas sobre el `main` actualizado  |

## El problema

Cuando dos agentes trabajan a la vez, pueden chocar de tres formas:

| Choque                   | Qué ocurre                                                          | Cómo se evita                       |
| ------------------------ | ------------------------------------------------------------------- | ----------------------------------- |
| **En los archivos**      | Comparten carpeta y uno sobrescribe lo que el otro está editando    | Aislamiento                         |
| **En Git**               | Sus ramas cambian las mismas líneas y Git no puede combinarlas solo | Reparto del trabajo y ramas cortas  |
| **En el comportamiento** | Git combina las ramas sin avisar, pero el resultado falla           | Pruebas sobre el `main` actualizado |

El tercero es el más peligroso, porque nada lo señala. Por ejemplo, un agente cambia `calculateFee()` para que devuelva centavos en lugar de dólares, y otro añade en un archivo distinto una llamada que espera dólares. Git no marca ningún conflicto, pero el cobro es incorrecto.

## Punto de partida: aislar a cada agente

Cada agente debe trabajar en su propia rama y su propia carpeta. Con `git worktree`, un mismo repositorio puede tener varias carpetas de trabajo:

```bash
git fetch origin
git worktree add -b feat/refunds ../app-refunds origin/main
git worktree add -b feat/logs ../app-logs origin/main
```

El aislamiento evita que los agentes se sobrescriban los archivos, pero no basta: las ramas todavía pueden chocar al integrarse. De eso se ocupan las prácticas siguientes.

## Prácticas

### 1. Repartir el trabajo

Es la práctica que más ayuda, porque evita el conflicto en lugar de resolverlo. Da a cada agente una tarea pequeña que toque archivos o módulos distintos.

- **Malo:** dos agentes modifican a la vez el mismo handler de pagos.
- **Bueno:** un agente trabaja en los reembolsos y otro en los logs.

Si dos tareas necesitan cambiar el mismo archivo, no las ejecutes en paralelo: asígnalas a un solo agente o haz una después de la otra.

### 2. Ramas cortas

Cada rama debe partir del `main` más reciente e integrarse pronto. Cuanto más tiempo vive, más se aleja de `main` y más conflictos acumula.

Si una tarea va a mantener una rama abierta mucho tiempo, divídela en partes que se puedan integrar por separado.

### 3. Integrar de a una

No integres varias ramas a la vez. Integra una y actualiza la siguiente sobre el nuevo `main` antes de continuar:

1. Integra `feat/refunds` en `main`.
2. Actualiza `feat/logs` con ese `main`:

   ```bash
   # dentro de ../app-logs
   git fetch origin
   git rebase origin/main
   ```

3. Resuelve los conflictos, si los hay, y ejecuta las pruebas.
4. Integra `feat/logs`.

Así, si algo falla, sabes qué rama lo provocó.

### 4. Pruebas como filtro

Cada rama debe pasar todas las pruebas **después** de actualizarse sobre `main`. Que las pasara antes no demuestra que funcione junto con los cambios de los demás.

Este filtro es el que detecta los choques de comportamiento, pero solo si hay pruebas que cubran el código afectado. Conviene que sea obligatorio en la integración continua, para que no dependa de que el agente se acuerde de ejecutarlas.

## Lista de comprobación

Antes de lanzar los agentes, revisa que:

- [ ] Cada agente tiene su propia rama y su propia carpeta.
- [ ] Cada tarea es pequeña y toca archivos o módulos distintos.
- [ ] Las tareas que comparten archivos se hacen una después de la otra.
- [ ] Todas las ramas parten del `main` más reciente.

Antes de integrar cada rama, revisa que:

- [ ] No se está integrando otra rama al mismo tiempo.
- [ ] Está actualizada sobre el último `main`.
- [ ] Pasa todas las pruebas después de esa actualización.
