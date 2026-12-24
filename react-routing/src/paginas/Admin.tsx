// useLoaderData lee lo que devolvió el loader protegido.
import { useLoaderData } from 'react-router'
// Tipo del loader de admin.
import type { cargarAdmin } from '../loaders'

// Página "/admin": solo llega aquí quien pasó el middleware exigirSesion.
export default function Admin() {
  // Usuario y datos "privados".
  const { usuario, totalLibros } = useLoaderData<typeof cargarAdmin>()
  // Panel.
  return (
    // Sección del panel.
    <section>
      {/* Título. */}
      <h1>Panel de administración</h1>
      {/* Saludo con el usuario que dejó el middleware en el contexto. */}
      <p>Hola, {usuario.nombre}. Hay {totalLibros} libros en la biblioteca.</p>
    </section>
  )
}
