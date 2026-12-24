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

// Devuelve los libros cuyo título o autor contiene el texto buscado (sin distinguir mayúsculas).
export function listarLibros(busqueda = ''): Libro[] {
  // Normaliza el texto buscado a minúsculas.
  const texto = busqueda.trim().toLowerCase()
  // Sin búsqueda, devuelve todos.
  if (!texto) return libros
  // Con búsqueda, filtra por título o autor.
  return libros.filter(
    // Comprueba cada libro.
    (libro) => `${libro.titulo} ${libro.autor}`.toLowerCase().includes(texto),
  )
}

// Busca un libro por su id; devuelve undefined si no existe.
export function obtenerLibro(id: string): Libro | undefined {
  // Primer libro con ese id.
  return libros.find((libro) => libro.id === id)
}
