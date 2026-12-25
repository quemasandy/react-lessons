// Pipeline de tokens: lee los JSON5 en formato DTCG y genera CSS y JSON con Style Dictionary.
// Se ejecuta con `npm run tokens` y antes de dev, test, storybook y build.

// Clase principal de Style Dictionary.
import StyleDictionary from 'style-dictionary'
// Utilidad para saber a qué tokens apunta una referencia como {color.accent.bg}.
import { getReferences } from 'style-dictionary/utils'

// Carpeta donde se escriben los archivos generados (ignorada por Git).
const buildPath = 'src/styles/generated/'

// Decide si una referencia se escribe como var(--ds-...) o como valor final.
// Regla de la casa: los primitivos son privados, así que solo se referencian semánticos y tokens de componente.
function referenciaPublica(token, { dictionary, usesDtcg }) {
  // Busca los tokens a los que apunta el valor original (en el diccionario completo, no en el filtrado por archivo).
  const refs = getReferences(usesDtcg ? token.original.$value : token.original.value, dictionary.unfilteredTokens ?? dictionary.tokens, { usesDtcg })
  // Solo escribe var() si todos los referenciados viven fuera de la capa primitiva.
  return refs.length > 0 && refs.every((ref) => !ref.filePath.includes('/primitive/'))
// Cierre de referenciaPublica.
}

// Filtro: tokens de la capa semántica.
const esSemantico = (token) => token.filePath.includes('/semantic/')
// Filtro: tokens de la capa de componente.
const esComponente = (token) => token.filePath.includes('/component/')

// Construye un tema completo: primitivos + semánticos del tema + componentes.
async function construirTema(tema) {
  // Crea una instancia de Style Dictionary con las fuentes del tema.
  const sd = new StyleDictionary({
    // Archivos de entrada: el orden importa, los posteriores pueden referenciar a los anteriores.
    source: ['tokens/primitive/*.json5', 'tokens/semantic/base.json5', `tokens/semantic/${tema}.json5`, 'tokens/component/*.json5'],
    // Calla el aviso de «referencias filtradas»: aquí filtramos a propósito para que los primitivos no salgan al CSS.
    // Una referencia rota de verdad sigue lanzando un error y detiene el build.
    log: { warnings: 'disabled' },
    // Plataformas de salida.
    platforms: {
      // Salida web.
      css: {
        // Grupo de transformaciones estándar para CSS (nombres en kebab-case, unidades, etc.).
        transformGroup: 'css',
        // Prefijo de todas las variables: --ds-...
        prefix: 'ds',
        // Carpeta de salida.
        buildPath,
        // Archivos que genera esta plataforma.
        files: [
          // Semánticos del tema: el claro en :root y en [data-theme=light]; cualquier otro solo con [data-theme=nombre].
          {
            // Nombre del archivo.
            destination: `theme-${tema}.css`,
            // Formato: bloque de variables CSS.
            format: 'css/variables',
            // Solo la capa semántica.
            filter: esSemantico,
            // Opciones del formato.
            options: {
              // Selector que activa el tema.
              selector: tema === 'light' ? ':root, [data-theme="light"]' : `[data-theme="${tema}"]`,
              // Los semánticos se escriben con su valor final: así los primitivos no salen al CSS.
              outputReferences: false,
            // Cierre de options.
            },
          // Cierre del archivo del tema.
          },
          // Tokens de componente: solo hace falta escribirlos una vez (desde el tema claro).
          ...(tema === 'light'
            // Archivo de componentes.
            ? [{
                // Nombre del archivo.
                destination: 'components.css',
                // Formato: bloque de variables CSS.
                format: 'css/variables',
                // Solo la capa de componente.
                filter: esComponente,
                // Opciones del formato.
                options: {
                  // Se declaran también en cada [data-theme] para que se recalculen dentro de un tema anidado.
                  selector: ':root, [data-theme]',
                  // var() cuando apunta a semánticos; valor final cuando apunta a primitivos privados.
                  outputReferences: referenciaPublica,
                // Cierre de options.
                },
              // Cierre del archivo de componentes.
              }]
            // En el tema oscuro no se genera este archivo.
            : []),
        // Cierre de files.
        ],
      // Cierre de css.
      },
      // Salida JSON plana para documentación y para la prueba de contraste.
      json: {
        // Transformaciones estándar para JS.
        transformGroup: 'js',
        // Carpeta de salida.
        buildPath,
        // Archivos JSON.
        files: [
          // Todos los tokens con su valor final, nombre y descripción.
          {
            // Nombre del archivo.
            destination: `tokens-${tema}.json`,
            // Formato: lista plana con metadatos.
            format: 'json/flat-con-metadatos',
          // Cierre del archivo JSON.
          },
        // Cierre de files.
        ],
      // Cierre de json.
      },
    // Cierre de platforms.
    },
  // Cierre de la configuración.
  })
  // Genera los archivos de todas las plataformas.
  await sd.buildAllPlatforms()
// Cierre de construirTema.
}

// Formato propio: un arreglo con capa, ruta, valor y descripción de cada token.
StyleDictionary.registerFormat({
  // Nombre con el que se usa en la configuración.
  name: 'json/flat-con-metadatos',
  // Recibe el diccionario y devuelve el texto del archivo.
  format: ({ dictionary }) =>
    // Convierte a JSON con sangría de dos espacios.
    JSON.stringify(
      // Recorre todos los tokens ya resueltos.
      dictionary.allTokens.map((token) => ({
        // Capa a partir de la carpeta del archivo fuente.
        capa: token.filePath.includes('/primitive/') ? 'primitivo' : token.filePath.includes('/semantic/') ? 'semántico' : 'componente',
        // Ruta con puntos, como color.accent.bg.
        ruta: token.path.join('.'),
        // Nombre de la variable CSS que lo expone (si es público).
        variable: `--ds-${token.path.join('-')}`,
        // Tipo DTCG.
        tipo: token.$type ?? token.type,
        // Valor final ya resuelto.
        valor: token.$value ?? token.value,
        // Descripción, si la tiene.
        descripcion: token.$description ?? token.comment ?? '',
      // Cierre del objeto por token.
      })),
      // Sin reemplazos.
      null,
      // Sangría.
      2,
    // Cierre de stringify.
    ),
// Cierre del formato.
})

// Construye cada tema; para una marca nueva añade su archivo en tokens/semantic/ y su nombre aquí.
for (const tema of ['light', 'dark']) await construirTema(tema)
// Confirma en la terminal.
console.log('Tokens generados en', buildPath)
