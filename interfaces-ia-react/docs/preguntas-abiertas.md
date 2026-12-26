# Preguntas abiertas

## 1. Funcionalidades del panel

Ya existe la [especificación de producto](https://claude.ai/artifact/Ecjv5M8YM2yyvsmEgzLWYd) y el [plan por fases](plan.md) propone el orden. Sus siete preguntas abiertas, con qué fase bloquea cada una y una recomendación por defecto, están en el plan.

## 2. Límites del plan gratuito de NVIDIA NIM

Lo que dicen las páginas de NVIDIA (comprobado el 25 de diciembre de 2026):

- **Es gratis solo para prototipos.** La FAQ de NVIDIA dice que los miembros del Developer Program tienen acceso gratuito a los endpoints «para prototipos, investigación, desarrollo y pruebas». Usarlo con usuarios reales cuenta como producción y requiere una licencia de NVIDIA AI Enterprise. Fuente: [NIM General FAQ](https://docs.api.nvidia.com/nim/docs/product).
- **El límite de peticiones varía.** La FAQ del foro de NVIDIA dice que el límite «varía según el modelo y puede variar según el número de usuarios concurrentes», y que cada cuenta puede ver su límite en build.nvidia.com. No da números. Fuente: [NVIDIA NIM FAQ](https://forums.developer.nvidia.com/t/nvidia-nim-faq/300317), publicado en 2024.

Lo que **no se pudo confirmar** en páginas oficiales:

- **40 peticiones por minuto:** muchos usuarios del foro de NVIDIA citan ese límite y piden subirlo a 200, pero ninguna página oficial que revisé lo publica. Ejemplo: [hilo «Is NIM free?»](https://forums.developer.nvidia.com/t/is-nim-free/369368). Sin verificar.
- **Créditos (1.000, ampliables a 5.000):** aparecen en títulos de hilos del foro, no en la documentación. Sin verificar si siguen existiendo o si se reemplazaron por el límite por minuto.
- **Qué modelos entran gratis:** el catálogo cambia. Hay que elegir el modelo mirando build.nvidia.com con la cuenta de Andy.

Qué hacer: cuando Andy cree su clave, revisar en build.nvidia.com el límite real de su cuenta y el modelo elegido, y anotarlo aquí.

## 3. Técnicas

- ¿El endpoint alojado de NVIDIA funciona con el SDK de OpenAI? La referencia no lo dice. Por ahora se usa `fetch` directo y no hace falta saberlo.
- **La llamada real a NVIDIA no está probada todavía.** El formato está probado con respuestas simuladas según la documentación de NVIDIA, pero el entorno donde se construyó no podía conectarse a NVIDIA. La primera vez que Andy ponga su clave, conviene lanzar una skill corta y revisar que llegue el texto y el uso de tokens.
- ¿Qué modelo de NVIDIA usar por defecto? Hoy es `nvidia/nemotron-3-super-120b-a12b`, sacado de la referencia de NVIDIA; falta comprobar que esté en el plan gratuito de la cuenta de Andy.
- ¿Se pasan los tipos a una carpeta compartida entre backend y frontend? Hoy están copiados en `frontend/src/api/types.ts` y ya son varios.
- ¿Cuándo se pasa de `synchronize` a migraciones en TypeORM? Propuesta: antes de la fase 4, cuando el historial empiece a tener corridas de pstack de verdad.
- ¿Qué precios usar si se cambia de proveedor? Hoy están en 0 (`PRICE_INPUT_PER_MILLION_USD` y `PRICE_OUTPUT_PER_MILLION_USD`).
- ¿El tope diario de 100.000 tokens y las 10 corridas por minuto están bien? Son números propuestos; Andy puede cambiarlos en `backend/.env` cuando vea el límite real de su cuenta de NVIDIA.

## Resueltas

- **¿Comparte algo con el simulador de entrevistas de `AGENTS.md`?** No. Respuesta de Andy (25 de diciembre de 2026): son proyectos separados. Esta interfaz no comparte código ni partes con el simulador.
- **¿`EventSource` o `fetch` con lectura del stream?** `EventSource`, con un `POST` previo que crea la corrida. Ver [ADR 0005](adr/0005-streaming-con-post-y-sse.md).
- **¿Por dónde empieza el panel?** Por lanzar una skill y ver la respuesta en vivo. Decisión de Andy (26 de diciembre de 2026). Ver [ADR 0002](adr/0002-primera-rebanada-lanzar-y-ver.md).
- **¿Dónde se guarda el historial de corridas?** En SQLite local, con TypeORM. Ver [ADR 0009](adr/0009-historial-en-sqlite-con-typeorm.md).
- **¿Hay CI o despliegue?** No, por ahora. Decisión de Andy (26 de diciembre de 2026). Ver [ADR 0013](adr/0013-pruebas-con-configuracion-propia.md).
