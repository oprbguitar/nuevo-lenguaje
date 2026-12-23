// Arma el marco donde corre cada programa. Es un documento sin origen: no puede leer el portal, su almacenamiento ni la clave de IA.
// Lleva el núcleo adentro porque los navegadores no dejan que un marco aislado cargue archivos de localhost.
import { unirModulos, seguro } from '../nucleo/empaquetar.js';

const MODULOS = ['palabras', 'colores', 'datos', 'escena3d', 'mundo3d', 'ejecucion', 'web', 'marco'];
const documento = (async () => {
  const fuentes = Object.fromEntries(await Promise.all(MODULOS.map(async m => { const r = await fetch(new URL(m === 'marco' ? './marco.js' : `../nucleo/${m}.js`, import.meta.url)); if (!r.ok) throw new Error(`No pude leer ${m}`); return [m, await r.text()]; })));
  return `<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><title>Resultado</title><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Public+Sans:wght@400;600;700&display=swap"><style>html,body{margin:0;height:100%;background:#fff}</style></head><body><main class="ene" id="raiz"></main><script type="module">const M = {};\n${seguro(unirModulos(MODULOS, fuentes))}</script></body></html>`;
})();
documento.catch(() => {});
/** Devuelve un iframe listo para insertar. Avisa con el mensaje «listo» cuando puede recibir un programa. */
export function crearMarco(titulo) {
  const m = document.createElement('iframe'); m.title = titulo; m.setAttribute('sandbox', 'allow-scripts allow-popups'); documento.then(d => { m.srcdoc = d; }, () => {}); return m;
}
