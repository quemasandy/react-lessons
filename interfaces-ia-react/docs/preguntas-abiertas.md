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

- ¿`EventSource` (solo GET) o `fetch` con lectura del stream (permite POST con el mensaje en el cuerpo)?
- ¿El endpoint alojado de NVIDIA funciona con el SDK de OpenAI? La referencia no lo dice; se puede probar con una llamada.
- ¿Se guarda historial de conversaciones? Si sí, ¿dónde (SQLite como en el simulador, o PostgreSQL como en el panel de operaciones)?

## Resueltas

- **¿Comparte algo con el simulador de entrevistas de `AGENTS.md`?** No. Respuesta de Andy (25 de diciembre de 2026): son proyectos separados. Esta interfaz no comparte código ni partes con el simulador.
