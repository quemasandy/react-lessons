
3. 🔥 ¿Por qué en el onClick pasas una flechita y no llamas la función directo?
4. 🔥 ¿Qué diferencia hay entre setCount de count más uno y setCount con prev, flecha, prev más uno? ¿Cuándo importa?
5. 🔥 ¿Para qué sirve el array de dependencias de useEffect, y qué bug aparece si te falta una?
6. ¿Qué es Vite y por qué reemplazó a Create React App y Webpack?
7. ¿Qué diferencia hay entre el modo dev y el build en Vite? ¿Por qué la página carga aunque tengas errores de TypeScript?
8. ¿Qué es un Fragment y para qué sirve?
9. ¿Qué diferencia hay entre CSS global y CSS Modules?
10. ¿Qué diferencia hay entre package.json y package-lock.json, y cuándo usas npm ci?

Las cinco con fuego son las de React puro. Esas te las preguntan casi seguro. Las otras cinco son de herramientas, y suman puntos si las contestas con seguridad.

¿Te las hago una por una y tú me respondes?

---

1. 🔥 ¿Cuáles son las reglas de los hooks y por qué existen?
Algo así, en unos veinte segundos:

"Hay dos reglas. Llamar a los hooks solo en el nivel superior del componente, nunca dentro de condiciones, loops ni callbacks. Y llamarlos solo desde componentes de React o desde custom hooks.

¿Por qué? Porque React no identifica los hooks por nombre, sino por el orden en que se llaman. Guarda el estado de cada uno en una lista. Si en un render se salta un hook, todo se corre y cada uno recibe el estado equivocado.

En la práctica, el plugin de ESLint de react-hooks me lo detecta antes de que llegue a ser un bug."

Regla, porqué, y experiencia. Esa estructura te sirve para casi cualquier pregunta.
---

2. 🔥 ¿Qué pasa cuando cambia el estado? ¿Qué se vuelve a renderizar y qué cambia de verdad en la página?
Así:

"Cuando cambia el estado, React vuelve a ejecutar el componente dueño de ese estado, y por defecto también todos sus hijos. Esa es la fase de render: React arma una nueva descripción de la interfaz.

Después compara esa descripción con la anterior. Eso se llama reconciliación. Y en la fase de commit aplica al DOM real solo lo que cambió. Si solo cambió un número, solo se toca ese texto.

O sea, re-renderizar no significa repintar la página. Y si un hijo pesado se re-renderiza sin necesidad, lo envuelvo en React.memo, o bajo el estado lo más cerca posible de donde se usa."

Fíjate en la frase del medio: re-renderizar no es repintar. Esa es la que separa a quien entiende React de quien solo lo usa.
