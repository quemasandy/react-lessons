// Forma de un libro en la app.
export type Libro = {
  // Identificador que aparece en la URL, como "/libros/2".
  id: string
  // Título del libro.
  titulo: string
  // Autor o autora.
  autor: string
  // Año de publicación.
  anio: number
}

// "Base de datos" de mentira, en memoria. Se reinicia al recargar la página.
const libros: Libro[] = [
  // Libro con id "1".
  { id: '1', titulo: 'Cien años de soledad', autor: 'Gabriel García Márquez', anio: 1967 },
  // Libro con id "2".
  { id: '2', titulo: 'Rayuela', autor: 'Julio Cortázar', anio: 1963 },
  // Libro con id "3".
  { id: '3', titulo: 'Huasipungo', autor: 'Jorge Icaza', anio: 1934 },
  // Libro con id "4".
  { id: '4', titulo: 'Ficciones', autor: 'Jorge Luis Borges', anio: 1944 },
]

// PASO 4 · Simulamos una API lenta para poder ver los estados de carga (en las pruebas no esperamos).
const RETRASO_MS = import.meta.env.MODE === 'test' ? 0 : 400

// Promesa que se resuelve después de `ms` milisegundos.
function esperar(ms: number) {
  // setTimeout envuelto en una promesa.
  return new Promise((resolver) => setTimeout(resolver, ms))
}

// Devuelve los libros cuyo título o autor contiene el texto buscado (sin distinguir mayúsculas).
export async function listarLibros(busqueda = ''): Promise<Libro[]> {
  // Espera como si fuera una petición de red.
  await esperar(RETRASO_MS)
  // Normaliza el texto buscado a minúsculas.
  const texto = busqueda.trim().toLowerCase()
  // Sin búsqueda, devuelve una copia de todos.
  if (!texto) return [...libros]
  // Con búsqueda, filtra por título o autor.
  return libros.filter(
    // Comprueba cada libro.
    (libro) => `${libro.titulo} ${libro.autor}`.toLowerCase().includes(texto),
  )
}

// Busca un libro por su id; devuelve undefined si no existe.
export async function obtenerLibro(id: string): Promise<Libro | undefined> {
  // Espera como si fuera una petición de red.
  await esperar(RETRASO_MS)
  // Primer libro con ese id.
  return libros.find((libro) => libro.id === id)
}

// Guarda un libro nuevo y lo devuelve con su id.
export async function crearLibro(datos: Omit<Libro, 'id'>): Promise<Libro> {
  // Espera como si fuera una petición de red.
  await esperar(RETRASO_MS)
  // Siguiente id libre: uno más que el mayor actual.
  const id = String(Math.max(0, ...libros.map((libro) => Number(libro.id))) + 1)
  // Objeto completo del libro.
  const libro = { id, ...datos }
  // Lo añade a la "base de datos".
  libros.push(libro)
  // Lo devuelve para redirigir a su detalle.
  return libro
}
