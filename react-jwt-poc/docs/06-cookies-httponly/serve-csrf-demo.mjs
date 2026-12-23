// Rol: servidor estático mínimo para csrf-demo.html (el "sitio atacante" de la lección 06), en el puerto 8080.
// Capa: herramienta de la lección; sin dependencias. Uso: node docs/06-cookies-httponly/serve-csrf-demo.mjs
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';

const html = await readFile(new URL('./csrf-demo.html', import.meta.url));
createServer((_req, res) => {
  res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
  res.end(html);
}).listen(8080, () => {
  console.log('Sitio "atacante" en:');
  // Mismo SITIO que el Token Lab (localhost; el puerto no cuenta para SameSite): las cookies SÍ viajan → frena el CSRF token.
  console.log('  http://localhost:8080   → mismo sitio, otro origen');
  // Otro SITIO (127.0.0.1 ≠ localhost): SameSite=Strict impide que viajen las cookies.
  console.log('  http://127.0.0.1:8080   → otro sitio');
});
