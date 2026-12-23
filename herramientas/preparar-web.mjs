// Reúne en salida/web solo lo que debe ser público: la página, el núcleo, los ejemplos y los gráficos.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), web = path.join(raiz, 'salida', 'web');
fs.rmSync(web, { recursive: true, force: true }); fs.mkdirSync(web, { recursive: true });
const copiar = (de, a = de) => fs.cpSync(path.join(raiz, de), path.join(web, a), { recursive: true });
copiar('portal', '.'); copiar('nucleo'); copiar('ejemplos'); copiar('documentacion');
// En la página pública, portal/ es la raíz: ../nucleo/ y ../ejemplos/ resuelven a /nucleo/ y /ejemplos/.
fs.writeFileSync(path.join(web, '_headers'), `/*
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  Content-Security-Policy: frame-ancestors 'self'
  Permissions-Policy: camera=(), microphone=(), geolocation=()
  Cache-Control: public, max-age=0, must-revalidate
`);
fs.writeFileSync(path.join(web, 'robots.txt'), 'User-agent: *\nAllow: /\n');
const n = fs.readdirSync(web, { recursive: true, withFileTypes: true }).filter(f => f.isFile());
console.log(`Listo: ${n.length} archivos en salida/web`);
