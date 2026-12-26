# 0006 · La clave de NVIDIA vive solo en el backend

- **Estado:** aceptada
- **Fecha:** 2026-12-26
- **Quién decidió:** propuesta, alineada con la regla del repositorio de mantener las claves fuera del navegador, de Git y de los registros

## Decisión

- La clave se lee de la variable `NVIDIA_API_KEY`, en `backend/.env`. Ese archivo está en el `.gitignore` de la raíz del repositorio; se sube solo `backend/.env.example`, sin valores.
- La clave va únicamente en la cabecera `Authorization` de la llamada a NVIDIA. No se envía al navegador, no se escribe en registros y los mensajes de error nunca la incluyen (hay una prueba que lo comprueba).
- El backend no ofrece un reenvío genérico a NVIDIA: solo lanza skills del catálogo, con un encargo de hasta 8000 caracteres.
- El backend escucha solo en `127.0.0.1`, así que no queda expuesto a la red.

## Consecuencias

- Para usar NVIDIA basta con editar un archivo local; no hay que pegar la clave en ningún chat ni en el código.
- Falta un límite propio de peticiones (por ejemplo con `@nestjs/throttler`) para no agotar la cuota de NVIDIA. Queda en el plan.
