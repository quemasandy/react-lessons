# 0003 · Backend en NestJS 12

- **Estado:** aceptada
- **Fecha:** 2026-12-26
- **Quién decidió:** Andy («el backend hazlo en Nest.js, porque es lo que estoy estudiando»)

## Contexto

Andy está aprendiendo NestJS. La versión publicada al crear el proyecto es la 12 (`@nestjs/core` 12.7.6), que trae cambios frente a versiones anteriores.

## Decisión

- El backend se creó con `@nestjs/cli` 12.1.0, que genera un proyecto **solo ESM**: los imports relativos terminan en `.js` y no existe `__dirname`.
- Las pruebas corren con **Vitest** (la plantilla de Nest 12 ya no usa Jest): unitarias junto al código (`*.spec.ts`) y de punta a punta en `test/`.
- La validación de entradas usa **zod** con `StandardSchemaValidationPipe`, que Nest trae desde la 12.1: el esquema se declara en `@Body({ schema })` y no hacen falta clases DTO.
- La configuración usa `@nestjs/config` con una validación propia en `src/config/env.ts`.
- Se quitaron dos cosas que la plantilla agrega por defecto: `@nestjs/observe`, que envía telemetría a un servicio externo, y `@nestjs/mau`, que despliega en la nube de Nest. Ninguna hace falta para correr el panel en local y la primera saca datos de la máquina.

## Consecuencias

- Los ejemplos de NestJS de cursos anteriores a la versión 12 pueden no compilar tal cual: lo más común es que falte el `.js` en un import.
- Si más adelante se quiere monitorizar el backend con Observe, se agrega a propósito y con su propio ADR.
