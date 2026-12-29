# Cómo diseñar un CLI para agentes de IA

Esta guía reúne los principios para crear herramientas de línea de comandos que un agente pueda usar bien sin ayuda. Siempre que se pueda, el CLI debe ser los ojos y las manos del agente: con él observa el sistema y actúa sobre él.

Los ejemplos usan `pay`, un CLI de pagos imaginario.

## Resumen

| Principio                                       | Regla                                                                  |
| ----------------------------------------------- | ---------------------------------------------------------------------- |
| [Módulos profundos](#1-módulos-profundos)       | Pocos comandos, fáciles de combinar, que resuelven mucho por dentro    |
| [Simulación](#2-simulación-antes-de-ejecutar)   | Todo comando que pueda destruir algo ofrece `--dry-run`                |
| [Subcomandos](#3-subcomandos)                   | La funcionalidad se descubre de forma gradual                          |
| [Errores que guían](#4-errores-que-guían)       | Cada error dice qué hacer a continuación                               |
| [Ayuda detallada](#5-ayuda-detallada)           | `--help` es completo e incluye ejemplos reales                         |
| [Salida en JSON](#6-salida-en-json)             | Legible por máquinas y breve por defecto                               |
| [Ejecución predecible](#7-ejecución-predecible) | Códigos de salida correctos, sin preguntas interactivas y con timeouts |

## Principios

### 1. Módulos profundos

Según John Ousterhout, un buen módulo tiene una interfaz pequeña que esconde mucha complejidad. En un CLI, eso significa que el agente pide un resultado y no tiene que conocer los pasos internos.

- **Superficial:** `create-order`, `add-card`, `get-token`, `authorize` y `capture`. El agente debe saber en qué orden usarlos.
- **Profundo:** un solo comando que resuelve todo lo anterior.

  ```bash
  pay run --market=EC --card=declined
  ```

Los comandos también deben poder combinarse: la salida de uno sirve de entrada al siguiente. Por ejemplo, `pay run` devuelve un `paymentId` que después usa `pay trace`:

```bash
pay trace <paymentId>
```

### 2. Simulación antes de ejecutar

Todo comando con efectos potencialmente destructivos debe ofrecer `--dry-run`, que muestra lo que haría sin hacerlo. Así el agente revisa el plan antes de ejecutarlo:

```text
$ pay refund p_123 p_124 p_125 --dry-run
Se reembolsarían 3 pagos por $120.
```

`--dry-run` solo protege si el agente se acuerda de usarlo. Por eso, en las operaciones más peligrosas conviene invertir el comportamiento: el comando simula por defecto y solo actúa con `--confirm`.

### 3. Subcomandos

Los subcomandos muestran la funcionalidad de forma gradual, en vez de toda a la vez. El agente gasta contexto solo en lo que necesita:

```bash
pay --help          # lista los comandos disponibles
pay refund --help   # explica uno en detalle
```

### 4. Errores que guían

Un error debe explicar qué ocurrió, por qué y qué hacer en su lugar.

- **Malo:**

  ```text
  Error: invalid state
  ```

- **Bueno:**

  ```text
  El pago p_123 está en AUTHORIZED y solo se reembolsa en CAPTURED.
  Ejecuta: pay capture p_123
  ```

Es el principio con mejor retorno: convierte un fallo en el siguiente paso, en vez de provocar varios intentos a ciegas.

### 5. Ayuda detallada

`--help` es la documentación que el agente lee justo cuando la necesita, así que debe ser completa. Lo más útil son los **ejemplos reales** de uso, más que la descripción de cada opción.

### 6. Salida en JSON

El JSON se filtra con herramientas como `jq` y evita que el agente tenga que interpretar tablas o colores:

```bash
pay run --market=EC --card=declined | jq -r '.paymentId'
```

La salida debe ser breve por defecto y dejar el resto para `--verbose`. Un JSON de 5.000 líneas también es un mal diseño, porque llena el contexto del agente.

### 7. Ejecución predecible

- **Códigos de salida correctos:** devuelve 0 solo si el comando funcionó.
- **Sin preguntas interactivas:** el comando nunca se queda esperando una respuesta por teclado.
- **Timeouts en todo:** ninguna operación puede quedarse colgada.
- **Resultados deterministas:** con la misma entrada y el mismo estado, el resultado es el mismo.

## Por dónde empezar

Un buen CLI no tiene que ser completo. Empieza con dos o tres comandos muy confiables y añade otro cuando veas que el agente improvisa el mismo script por segunda vez.

## Lista de comprobación

Antes de dar por terminado un comando, revisa que:

- [ ] Resuelve una tarea completa sin exigir que el agente conozca los pasos internos.
- [ ] Su salida sirve de entrada para otros comandos.
- [ ] Si puede destruir algo, ofrece `--dry-run`; si es muy peligroso, simula por defecto y exige `--confirm`.
- [ ] Aparece en la ayuda general y tiene su propio `--help` con ejemplos reales.
- [ ] Sus errores indican el siguiente paso.
- [ ] Devuelve JSON breve y deja el detalle para `--verbose`.
- [ ] Sale con 0 solo si funcionó.
- [ ] No hace preguntas interactivas y tiene timeout.
- [ ] Da resultados deterministas.
