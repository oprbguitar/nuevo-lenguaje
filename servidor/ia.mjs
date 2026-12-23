// Conexión con inteligencias artificiales. La clave vive solo en este equipo: nunca llega al navegador ni al repositorio.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ErrorEne } from '../nucleo/palabras.js';
import { TAREAS } from '../nucleo/guia-ia.js';

const ARCHIVO = process.env.ENE_CONFIG_IA ?? path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'config', 'ia.json');
export const PROVEEDORES = {
  claude: { nombre: 'Claude (Anthropic)', url: 'https://api.anthropic.com', modelo: 'claude-opus-5-6', entorno: 'ANTHROPIC_API_KEY' },
  openai: { nombre: 'Compatible con OpenAI', url: 'https://api.openai.com/v1', modelo: '', entorno: 'OPENAI_API_KEY' },
  local: { nombre: 'Local con Ollama', url: 'http://localhost:11434/v1', modelo: '', entorno: null },
};
export function leerConfig() {
  let c = {}; try { c = JSON.parse(fs.readFileSync(ARCHIVO, 'utf8')); } catch { /* aún sin configurar */ }
  const proveedor = Object.hasOwn(PROVEEDORES, c.proveedor ?? '') ? c.proveedor : process.env.ANTHROPIC_API_KEY || !process.env.OPENAI_API_KEY ? 'claude' : 'openai', p = PROVEEDORES[proveedor];
  return { proveedor, modelo: c.modelo || p.modelo, url: (c.url || p.url).replace(/\/+$/, ''), clave: c.clave || (p.entorno && process.env[p.entorno]) || '' };
}
export function guardarConfig({ proveedor, modelo = '', url = '', clave }) {
  if (!Object.hasOwn(PROVEEDORES, proveedor)) throw new ErrorEne('No conozco ese proveedor de IA.');
  if (url && !/^https:\/\/|^http:\/\/(localhost|127\.0\.0\.1)(:|\/|$)/.test(url)) throw new ErrorEne('La dirección debe empezar con https:// (o ser de este equipo).');
  let previo = {}; try { previo = JSON.parse(fs.readFileSync(ARCHIVO, 'utf8')); } catch { /* primera vez */ }
  // Si cambia el destino, la clave anterior no se reutiliza: podría terminar en otro proveedor.
  const mismo = previo.proveedor === proveedor && (previo.url ?? '') === url;
  fs.mkdirSync(path.dirname(ARCHIVO), { recursive: true });
  fs.writeFileSync(ARCHIVO, JSON.stringify({ proveedor, modelo, url, clave: clave || (mismo ? previo.clave : '') || '' }, null, 2), { mode: 0o600 });
}
export function estadoIA() { const { proveedor, modelo, url, clave } = leerConfig(); return { proveedor, modelo, url: url === PROVEEDORES[proveedor].url ? '' : url, lista: Boolean(modelo && (clave || proveedor === 'local')) }; }

export async function consultarIA(pregunta, tarea = 'responder') {
  const c = leerConfig(), sistema = typeof TAREAS[tarea] === 'function' ? TAREAS[tarea]() : TAREAS[tarea] ?? TAREAS.responder;
  if (!c.modelo) throw new ErrorEne('Falta elegir el modelo de IA.', 0, 0, 'Escríbelo en el portal, en «Conectar IA».');
  if (!c.clave && c.proveedor !== 'local') throw new ErrorEne('La inteligencia artificial todavía no está conectada.', 0, 0, 'En el portal abre «Conectar IA», o define la variable de entorno ' + PROVEEDORES[c.proveedor].entorno + '.');
  const claude = c.proveedor === 'claude';
  let r;
  try {
    r = await fetch(claude ? `${c.url}/v1/messages` : `${c.url}/chat/completions`, {
      method: 'POST', signal: AbortSignal.timeout(180000),
      headers: { 'content-type': 'application/json', ...(claude ? { 'x-api-key': c.clave, 'anthropic-version': '2026-10-21' } : c.clave ? { authorization: `Bearer ${c.clave}` } : {}) },
      body: JSON.stringify(claude ? { model: c.modelo, max_tokens: 16000, system: sistema, messages: [{ role: 'user', content: pregunta }] } : { model: c.modelo, messages: [{ role: 'system', content: sistema }, { role: 'user', content: pregunta }] }),
    });
  } catch (e) { throw new ErrorEne(e.name === 'TimeoutError' ? 'La IA tardó demasiado en responder.' : 'No pude llegar al servicio de IA.', 0, 0, c.proveedor === 'local' ? '¿Está encendido Ollama?' : 'Revisa tu conexión a internet.'); }
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw new ErrorEne({ 401: 'La clave de IA no es válida.', 403: 'Tu clave no tiene permiso para usar ese modelo.', 404: `No existe el modelo «${c.modelo}».`, 429: 'Llegaste al límite de uso de la IA. Espera un momento.' }[r.status] ?? `El servicio de IA respondió con un error (${r.status}).`, 0, 0, d.error?.message ?? '');
  if (claude && d.stop_reason === 'refusal') throw new ErrorEne('La IA prefirió no responder a ese pedido.');
  const t = claude ? (d.content ?? []).filter(b => b.type === 'text').map(b => b.text).join('') : d.choices?.[0]?.message?.content;
  if (!t) throw new ErrorEne('La IA devolvió una respuesta vacía.');
  return t;
}
