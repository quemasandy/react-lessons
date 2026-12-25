// Escala lineal de D3: convierte valores de datos en píxeles. D3 calcula y React dibuja.
import { scaleLinear } from 'd3-scale'

// Props del minigráfico.
type SparklineProps = {
  // Valores mes a mes; null es un mes sin dato.
  values: (number | null)[]
  // Descripción para lectores de pantalla.
  label: string
// Cierre de las props.
}

// Ancho interno del dibujo en unidades SVG.
const WIDTH = 120
// Alto interno del dibujo.
const HEIGHT = 32
// Margen para que el punto final no se corte.
const PADDING = 4

// Minigráfico de tendencia: una línea fina y un punto en el último mes.
export function Sparkline({ values, label }: SparklineProps) {
  // Solo los valores que existen, para calcular el mínimo y el máximo.
  const known = values.filter((value): value is number => value !== null)
  // Con menos de dos puntos no hay tendencia que dibujar.
  if (known.length < 2) return null
  // Eje horizontal: del primer al último mes.
  const x = scaleLinear().domain([0, values.length - 1]).range([PADDING, WIDTH - PADDING])
  // Eje vertical: invierte el rango porque en SVG la y crece hacia abajo.
  const y = scaleLinear().domain([Math.min(...known), Math.max(...known)]).range([HEIGHT - PADDING, PADDING])
  // Construye el atributo `d` del trazado: «M» empieza un tramo y «L» lo continúa; un null corta la línea.
  const path = values.reduce<{ d: string; open: boolean }>((acc, value, index) => {
    // Un hueco cierra el tramo actual.
    if (value === null) return { d: acc.d, open: false }
    // Comando según si hay un tramo abierto.
    const command = acc.open ? 'L' : 'M'
    // Añade el punto con dos decimales.
    return { d: `${acc.d}${command}${x(index).toFixed(2)},${y(value).toFixed(2)} `, open: true }
  // Valor inicial del acumulador.
  }, { d: '', open: false }).d
  // Índice del último mes con dato.
  const lastIndex = values.findLastIndex((value) => value !== null)
  // Dibujo.
  return (
    // `role="img"` y aria-label resumen la tendencia en una frase.
    <svg className="sparkline" viewBox={`0 0 ${WIDTH} ${HEIGHT}`} role="img" aria-label={label} preserveAspectRatio="none">
      {/* Línea de tendencia. */}
      <path d={path} className="sparkline__line" />
      {/* Punto del mes actual, con anillo del color de la superficie. */}
      <circle cx={x(lastIndex)} cy={y(values[lastIndex] ?? 0)} r={3.5} className="sparkline__dot" />
    {/* Cierre del SVG. */}
    </svg>
  // Cierre del JSX.
  )
// Cierre de Sparkline.
}
