# Top 12 para que los agentes escriban código de calidad

Esta guía reúne las doce cosas con más impacto para que un agente escriba buen código, detecte sus errores, los corrija solo y no los repita. Están pensadas para TypeScript, Node.js, NestJS, React y AWS, y ordenadas de mayor a menor impacto. Funcionan con cualquier agente o modelo de IA, porque viven en el repositorio y no en la herramienta que uses. Las dos últimas, TLA+ y Lean, tienen su propio lenguaje y solo compensan en las partes más delicadas.

La idea central: **cada error de un agente se convierte en un mecanismo automático que impide que cualquier agente lo repita.** Una instrucción se puede ignorar; una comprobación que falla, no.

Los ejemplos usan un sistema de pagos imaginario.

## Resumen

| #   | Mecanismo                                                                     | Error del agente que evita                             | Herramientas                  |
| --- | ----------------------------------------------------------------------------- | ------------------------------------------------------ | ----------------------------- |
| 1   | [Bucle de autocorrección](#1-bucle-de-autocorrección)                         | Da por terminado un código que no funciona             | npm scripts                   |
| 2   | [Pruebas de regresión](#2-pruebas-de-regresión)                               | Reintroduce un error ya corregido                      | Vitest o Jest                 |
| 3   | [Controles obligatorios en CI](#3-controles-obligatorios-en-ci)               | Integra código defectuoso o desactiva pruebas          | GitHub Actions, CODEOWNERS    |
| 4   | [Tipos estrictos](#4-tipos-estrictos)                                         | Crea estados inválidos u olvida casos                  | TypeScript `strict`           |
| 5   | [Reglas de lint propias](#5-reglas-de-lint-propias)                           | Repite un patrón que no quieres                        | ESLint, typescript-eslint     |
| 6   | [Pruebas de integración y E2E](#6-pruebas-de-integración-y-e2e)               | Las piezas funcionan solas, pero no juntas             | Testcontainers, Playwright    |
| 7   | [Criterios de aceptación ejecutables](#7-criterios-de-aceptación-ejecutables) | Entiende mal el requisito                              | Vitest, Playwright            |
| 8   | [Límites de arquitectura](#8-límites-de-arquitectura)                         | Mezcla capas o copia código muerto                     | dependency-cruiser, Knip      |
| 9   | [Validación e invariantes](#9-validación-e-invariantes)                       | Acepta datos inválidos o duplica registros             | Zod, restricciones en la base |
| 10  | [Instrucciones y guías](#10-instrucciones-y-guías)                            | No conoce las decisiones del proyecto                  | `AGENTS.md`, Markdown         |
| 11  | [TLA+ para diseños concurrentes](#11-tla-para-diseños-concurrentes)           | Diseña un flujo que falla en un orden que nadie previó | TLA+, TLC                     |
| 12  | [Lean para lógica crítica](#12-lean-para-lógica-crítica)                      | Escribe un cálculo que falla con ciertas entradas      | Lean, Lake                    |

## Qué tenemos y qué falta

Estado de este proyecto. Un mecanismo se marca solo cuando están marcadas todas sus partes. Actualiza la casilla en el mismo commit que añade cada parte.

- [ ] **1. Bucle de autocorrección**
  - [x] `npm run verify` ejecuta el formato, el lint, los tipos y el build.
  - [x] `AGENTS.md` pide ejecutarlo y corregir hasta que pase.
  - [x] Husky lo ejecuta en cada commit.
  - [ ] `verify` incluye también las pruebas rápidas.
- [ ] **2. Pruebas de regresión**
  - [ ] Hay una herramienta de pruebas instalada, como Vitest.
  - [ ] Cada error corregido deja una prueba.
- [ ] **3. Controles obligatorios en CI**
  - [ ] CI ejecuta `verify` en cada pull request.
  - [ ] `main` está protegida y no acepta cambios si `verify` falla.
  - [ ] El agente no puede cambiar los controles sin tu aprobación.
- [ ] **4. Tipos estrictos**
  - [x] El proyecto usa TypeScript con `strict`.
  - [ ] Los estados inválidos no compilan.
- [x] **5. Reglas de lint propias**
  - [x] El lint usa reglas de React ya existentes.
  - [x] Hay reglas propias cuyo mensaje dice cómo corregir el error.
- [ ] **6. Pruebas de integración y E2E**
  - [ ] Playwright prueba la búsqueda, el filtro y los favoritos.
- [ ] **7. Criterios de aceptación ejecutables**
  - [ ] Cada función nueva empieza con pruebas que fallan.
- [ ] **8. Límites de arquitectura**
  - [ ] `verify` falla si un módulo importa lo que no debe.
  - [ ] `verify` detecta código y exports sin uso.
- [ ] **9. Validación e invariantes**
  - [ ] Se validan los datos de `properties.json` y de `localStorage`.
- [ ] **10. Instrucciones y guías**
  - [x] `AGENTS.md` existe y es breve.
  - [ ] Los procedimientos que se repiten tienen una guía enlazada desde `AGENTS.md`.

Todavía no hacen falta en este proyecto:

- [ ] **11. TLA+:** cuando haya flujos concurrentes.
- [ ] **12. Lean:** cuando haya cálculos críticos.
- [ ] **Pruebas de integración y restricciones en la base de datos:** cuando haya backend.

## Los 12 mecanismos

### 1. Bucle de autocorrección

Es el primero porque todos los demás se conectan a él. Reúne las comprobaciones rápidas en un solo comando:

```json
{
  "scripts": {
    "verify": "tsc --noEmit && eslint . && vitest run"
  }
}
```

Después, dile al agente en `AGENTS.md` cómo usarlo:

```md
Antes de dar una tarea por terminada, ejecuta `npm run verify`.
Si falla, corrige el código y repite hasta que pase.
No desactives reglas ni pruebas para conseguirlo.
Si tras cinco intentos sigue fallando, detente y explica por qué.
```

Así el agente escribe, comprueba, lee los errores y corrige sin que intervengas.

- **Hazlo rápido.** Se ejecuta muchas veces en cada tarea. Deja las pruebas lentas para CI.
- **No te fíes solo de la instrucción.** El agente puede saltársela. Lo que de verdad impide integrar código que falla es CI, el mecanismo 3.

### 2. Pruebas de regresión

Cada error corregido deja una prueba permanente. El orden importa: primero la prueba falla por ese error y después se corrige el código. Una prueba que nunca se vio fallar no demuestra nada.

### 3. Controles obligatorios en CI

El bucle local se puede saltar; CI, no. Protege `main` para que nada se integre si falla `verify`, las pruebas de integración o las E2E.

El agente tampoco debe poder debilitar lo que lo vigila. Exige tu aprobación, con `CODEOWNERS` y la revisión de code owners activada en la rama protegida, para cambiar:

- los workflows de CI y el propio `CODEOWNERS`;
- la configuración de TypeScript, ESLint y arquitectura;
- los scripts de `package.json` y `AGENTS.md`;
- las pruebas críticas;
- las reglas de los modelos de TLA+ y los teoremas de Lean.

### 4. Tipos estrictos

Activa `strict` y diseña los tipos para que un estado inválido no compile:

```ts
type Payment =
  | { status: "pending" }
  | { status: "captured"; capturedAt: Date }
  | { status: "refunded"; capturedAt: Date; refundId: string };

function describe(payment: Payment): string {
  switch (payment.status) {
    case "pending":
      return "Pendiente";
    case "captured":
      return `Cobrado el ${payment.capturedAt.toISOString()}`;
    case "refunded":
      return `Reembolsado: ${payment.refundId}`;
    default: {
      const unhandled: never = payment;
      return unhandled;
    }
  }
}
```

No se puede crear un reembolso sin `refundId`. Y si un agente añade un estado nuevo, el código no compila hasta que lo trate aquí.

### 5. Reglas de lint propias

Cuando corrijas el mismo patrón por segunda vez, conviértelo en una regla. El mensaje debe decir qué hacer, porque es lo que el agente lee para corregirse:

```js
"no-restricted-imports": ["error", {
  paths: [{
    name: "axios",
    message: "Usa src/http/client.ts: ya incluye timeout y reintentos.",
  }],
}]
```

Empieza por las reglas que ya existen, como `@typescript-eslint/no-explicit-any` para prohibir `any`. Escribe una desde cero solo si ninguna sirve.

### 6. Pruebas de integración y E2E

Dales más peso que a las unitarias: un agente puede hacer pasar una prueba llena de mocks sin que el sistema funcione.

- **Integración:** prueba la API de NestJS con una base de datos real en Testcontainers.
- **E2E:** prueba con Playwright los pocos flujos que no pueden fallar, como pagar o registrarse.

### 7. Criterios de aceptación ejecutables

Antes de pedir una función, escribe sus criterios como pruebas que fallan. El agente sabe exactamente cuándo ha terminado y tú revisas el requisito, no cada línea.

- **Ambiguo:** «Añade reembolsos».
- **Verificable:** «Un pago cobrado se reembolsa una sola vez; el segundo intento devuelve 409 y no mueve dinero».

Si el agente escribe esas pruebas, revísalas antes de que empiece a programar.

### 8. Límites de arquitectura

Define qué puede importar cada capa y haz que `verify` falle si se incumple. Por ejemplo, con dependency-cruiser, que el dominio no importe nada de NestJS ni del SDK de AWS.

Usa Knip para encontrar código y exports sin uso. Bórralos: los agentes copian lo que encuentran, también los patrones antiguos.

### 9. Validación e invariantes

Los tipos desaparecen al ejecutar el código, así que hacen falta dos defensas más:

- **En la entrada:** valida con Zod todo lo que viene de fuera, como peticiones, eventos, variables de entorno y respuestas de otras API.
- **En la base de datos:** protege las reglas de negocio con restricciones únicas o escrituras condicionales. Así no hay dos reembolsos del mismo pago aunque el código esté mal.

### 10. Instrucciones y guías

No están más arriba porque dependen de que el agente las siga. Úsalas solo para lo que no se puede comprobar automáticamente:

- **`AGENTS.md`:** cómo ejecutar `verify`, decisiones de diseño y sus motivos. Que sea breve. Si tu herramienta lee otro archivo, haz que apunte a este en lugar de copiar el contenido.
- **Guías en Markdown:** procedimientos que se repiten, como crear un endpoint o corregir un error. Guárdalas en el repositorio y enlázalas desde `AGENTS.md`.

Si una instrucción se puede convertir en un tipo, una regla o una prueba, conviértela y bórrala de aquí.

### 11. TLA+ para diseños concurrentes

Comprueba un diseño antes de programarlo. Describes los pasos del sistema y las reglas que nunca deben romperse, y su verificador, TLC, recorre todos los estados posibles dentro de los límites que fijes.

Úsalo cuando haya concurrencia, reintentos, colas o varios servicios. Por ejemplo, dos procesos atienden el mismo reembolso, uno se cae a la mitad y el mensaje se reintenta: ¿se puede devolver el dinero dos veces? Una prueba cubre el orden que se te ocurrió; TLC los recorre todos.

- **Cómo se corrige el agente:** si una regla se rompe, TLC muestra la secuencia exacta de pasos. El agente corrige el diseño y convierte esa secuencia en una prueba de integración.
- **Qué revisas tú:** las reglas y los límites. Un modelo demasiado pequeño pasa sin demostrar gran cosa.
- **Qué no cubre:** no lee tu TypeScript. Que el código siga el diseño lo comprueban las pruebas de integración.

### 12. Lean para lógica crítica

Demuestra que una propiedad se cumple con cualquier entrada, no solo con las que probaste.

Úsalo en funciones puras donde un error sale caro, como comisiones, repartos de dinero o permisos. Por ejemplo: «al repartir un pago entre varios vendedores, la suma siempre coincide con el total, al centavo».

- **Cómo se corrige el agente:** escribe la función y el teorema en Lean, y ajusta la demostración hasta que `lake build --wfail` pase. Sin `--wfail`, una demostración incompleta, marcada con `sorry`, solo produce un aviso.
- **Qué revisas tú:** que el teorema diga lo que quieres y que el agente no haya añadido axiomas. La demostración la comprueba Lean.
- **Qué no cubre:** tampoco lee tu TypeScript. Ejecuta ambas versiones con las mismas entradas aleatorias y compara los resultados. Así comprueba AWS que Cedar, su lenguaje de permisos escrito en Rust, coincide con su modelo en Lean.

## Qué hacer cuando un agente se equivoca

El agente puede hacer solo todos los pasos. Tú revisas el resultado.

1. **Reproducir.** Escribe una prueba que falle por ese error. Si no lo consigue, se detiene y lo explica.
2. **Corregir.** Cambia el código, no la prueba, hasta que `verify` pase.
3. **Prevenir.** Añade el primer mecanismo de esta lista que habría detectado el error:
   1. un tipo;
   2. una regla de lint o de arquitectura;
   3. una validación o una restricción en la base de datos;
   4. la prueba del paso 1, si nada anterior sirve;
   5. una instrucción, como último recurso.

   Si falló el diseño de un flujo concurrente, modélalo en TLA+. Si falló un cálculo crítico, valora demostrarlo en Lean.

4. **Comprobar.** Reintroduce el error un momento y confirma que el mecanismo falla.
5. **Entregar.** Incluye la corrección, la prueba y el mecanismo en el mismo pull request.

## Por dónde empezar

Monta primero el 1, el 2 y el 3 en un solo proyecto: con ellos el agente ya corrige solo lo que las comprobaciones detectan, y ese código no llega a `main`. Sigue con el 4 y el 5, que son baratos y avisan en segundos. Añade el resto cuando un error real lo pida.

Deja TLA+ y Lean para cuando tengas un flujo concurrente o un cálculo donde un fallo cueste dinero o datos. De los dos, empieza por TLA+: los errores de concurrencia son más comunes en un backend y los más difíciles de encontrar con pruebas.

## Lista de comprobación

Repásala con cada error corregido:

- [ ] Hay una prueba que falló antes de la corrección.
- [ ] Hay un mecanismo que evita que se repita, y se comprobó que lo detecta.
- [ ] Ninguna prueba ni regla se debilitó para que pasara.

## Origen

El orden y la selección son una síntesis propia, basada en las técnicas de verificación para agentes de Lauren Tan (@poteto).
