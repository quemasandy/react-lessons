# 0001 · Registrar decisiones con ADR

- **Estado:** aceptada
- **Fecha:** 2026-12-26
- **Quién decidió:** propuesta, a partir del pedido de Andy de que todo quede bien documentado

## Contexto

Andy quiere que el proyecto quede documentado con la mejor documentación posible, con C4. Los diagramas C4 muestran **cómo es** el sistema, pero no **por qué** quedó así. Sin el porqué, una decisión se discute de nuevo cada vez que alguien la ve.

## Decisión

Cada decisión importante se escribe como un ADR en `docs/adr/`, con el formato de Michael Nygard: contexto, decisión y consecuencias. Además, cada ADR dice si la decidió Andy o si es una propuesta.

## Consecuencias

- Cambiar una decisión es escribir un ADR nuevo que reemplace al anterior, no borrar el viejo.
- Los diagramas C4 viven en `docs/arquitectura/c4.md` y se mantienen al día con el código.
