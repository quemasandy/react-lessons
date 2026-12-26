# 0013 · Pruebas con configuración propia y sin CI

- **Estado:** aceptada
- **Fecha:** 2026-12-26
- **Quién decidió:** Andy decidió que no haya CI («no utilices GitHub Actions, y por el momento no intentes programar deploy o CI»); la forma de las pruebas es propuesta

## Contexto

`ConfigModule.forRoot()` lee `backend/.env` y valida las variables cuando se importa el módulo. Si las pruebas usaran el mismo `AppModule`, dependerían del `.env` de quien las corre: con una clave puesta, llamarían a NVIDIA.

## Decisión

- `AppModule.forRoot(overrides?)` arma el módulo raíz. `main.ts` lo llama sin argumentos y lee `backend/.env`. Las pruebas le pasan su configuración e ignoran el `.env`.
- `src/testing/test-app.ts` arma la app completa para una prueba: proveedor de prueba sin pausas, SQLite en memoria, skills y bitácora de ejemplo, y la opción de cambiar cualquier variable o el proveedor.
- Las pruebas de los servicios usan esa app real con SQLite en memoria en lugar de repositorios falsos, así prueban también la entidad y las consultas.
- **No hay CI, GitHub Actions ni despliegue.** Las pruebas se corren en la máquina con `npm test` y `npm run test:e2e` en `backend` y `npm test` en `frontend`.

## Consecuencias

- Ninguna prueba necesita clave ni red, y cada una empieza con la base vacía.
- Nada comprueba solo que las pruebas pasen en cada cambio: hay que correrlas antes de subir.
