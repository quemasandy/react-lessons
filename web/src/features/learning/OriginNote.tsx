export default function OriginNote({ broken }: { broken: boolean }) {
  if (broken) throw new Error('Ejemplo de error durante el render')
  return <p>Loja · 1 850 m · Jazmín y durazno. Módulo cargado.</p>
}
