# 0009 · Historial de corridas en SQLite con TypeORM

- **Estado:** aceptada
- **Fecha:** 2026-12-26
- **Quién decidió:** Andy pidió el historial («después sumamos entender, con el historial de cada corrida»); la base de datos y el ORM son propuesta

## Contexto

En la rebanada 1 las corridas vivían en memoria y se perdían al reiniciar el backend. Para «entender» hace falta volver a una corrida días después: qué skill, qué encargo, qué respondió, cómo terminó y cuánto tardó. El panel corre en la máquina del dev ([plan](../plan.md)), así que no hace falta un servidor de base de datos.

## Decisión

- **SQLite** en un archivo local, `backend/data/panel.sqlite` por defecto (`DATABASE_PATH`). La carpeta `data/` está en `.gitignore`.
- **TypeORM** con `@nestjs/typeorm` y el driver `better-sqlite3`. `@nestjs/typeorm` sigue la versión 12 de Nest (Drizzle tiene `@nestjs/drizzle` en su versión 0.0.2), TypeORM es una de las formas más usadas de trabajar con bases de datos en Nest, y la entidad `RunEntity` se lee como una clase con decoradores, igual que el resto de Nest.
- Cada corrida se guarda **al crearla**, con estado `running`, y se actualiza **al terminar** con la respuesta completa, el estado, la duración, los tokens y el costo. Así aparece en el historial mientras corre.
- Al arrancar, las corridas que quedaron en `running` pasan a `interrupted`: son de un backend que se apagó a mitad de camino.
- `synchronize: true`: TypeORM crea y ajusta la tabla al arrancar. Sirve para un panel local en desarrollo. Cuando el historial importe de verdad, se pasa a migraciones con su propio ADR.
- Los eventos SSE siguen en memoria (`ReplaySubject`) 10 minutos después de terminar, para quien se conecte tarde. El historial es la fuente de verdad después de eso.
- Endpoints nuevos: `GET /api/runs?limit&offset` (página del historial, de la más nueva a la más vieja) y `GET /api/runs/:id` (la corrida completa).

## Consecuencias

- `better-sqlite3` es un módulo nativo. Trae binarios para Windows, macOS y Linux con Node 22; si `npm install` intenta compilarlo, hacen falta las herramientas de compilación del sistema.
- Las pruebas usan `DATABASE_PATH=:memory:`: cada prueba tiene su base vacía y no toca el archivo del dev.
- Con `synchronize`, renombrar una columna puede borrar sus datos. Para un historial local es aceptable; está anotado como riesgo en el plan.
