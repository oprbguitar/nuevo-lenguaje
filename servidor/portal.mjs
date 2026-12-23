// El portal: un servidor pequeño que solo escucha en este equipo.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { VERSION } from '../nucleo/compilar.js';
import { MotorSQLite } from './sqlite.mjs';
import { consultarIA, estadoIA, guardarConfig } from './ia.mjs';

export const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const ESTADO = process.env.ENE_ESTADO ?? path.join(RAIZ, '.portal.json');
const DATOS = process.env.ENE_DATOS ?? path.join(RAIZ, 'datos');
const PUBLICAS = ['portal', 'nucleo', 'ejemplos', 'documentacion'];
const TIPOS = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.json': 'application/json', '.png': 'image/png', '.md': 'text/plain', '.ene': 'text/plain' };

export function encender({ puerto = Number(process.env.ENE_PUERTO) || 5005, intentos = 10 } = {}) {
  const token = crypto.randomBytes(24).toString('hex'), bases = new Map(); let real = puerto;
  const json = (res, c, d) => { res.writeHead(c, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' }); res.end(JSON.stringify(d)); };
  const cuerpo = req => new Promise((ok, mal) => { let s = ''; req.setEncoding('utf8'); req.on('data', d => { s += d; if (s.length > 2e6) { mal(new Error('Pedido demasiado grande')); req.destroy(); } }); req.on('end', () => { try { ok(JSON.parse(s || '{}')); } catch (e) { mal(e); } }); req.on('error', mal); });
  function base(nombre) {
    const n = path.basename(String(nombre)).replace(/\.db$/i, '');
    if (!/^[\p{L}\p{N}_-]{1,60}$/u.test(n)) throw new Error('Ese nombre de base de datos no es válido.');
    if (!bases.has(n)) { fs.mkdirSync(DATOS, { recursive: true }); bases.set(n, new MotorSQLite(path.join(DATOS, `${n}.db`))); }
    return bases.get(n);
  }
  const API = {
    apagar: async () => { setTimeout(apagar, 120); return { apagado: true }; },
    bd: async b => ({ resultado: await base(b.base).ejecutar(b.op) }),
    ia: async b => ({ respuesta: await consultarIA(String(b.pregunta ?? ''), b.tarea) }),
    'ia/configurar': async b => { guardarConfig(b); return estadoIA(); },
  };
  const servidor = http.createServer(async (req, res) => {
    try {
      // Solo se atiende a este equipo y por su nombre real (evita que otra web se haga pasar por el portal).
      if (![`localhost:${real}`, `127.0.0.1:${real}`].includes(req.headers.host)) return json(res, 403, { error: 'Dirección no permitida' });
      const ruta = decodeURIComponent(new URL(req.url, 'http://x').pathname);
      if (ruta === '/api/estado' && req.method === 'GET') return json(res, 200, { encendido: true, version: VERSION, token, ia: estadoIA() });
      if (ruta.startsWith('/api/')) {
        const f = Object.hasOwn(API, ruta.slice(5)) ? API[ruta.slice(5)] : null;
        if (!f || req.method !== 'POST') return json(res, 404, { error: 'No existe' });
        if (req.headers['x-ene-token'] !== token) return json(res, 403, { error: 'Falta el permiso del portal. Recarga la página.' });
        try { return json(res, 200, await f(await cuerpo(req))); } catch (e) { return json(res, 400, { error: e.message, pista: e.pista ?? '' }); }
      }
      if (ruta === '/') { res.writeHead(302, { location: '/portal/' }); return res.end(); }
      const abs = path.resolve(RAIZ, '.' + ruta + (ruta.endsWith('/') ? 'index.html' : '')), rel = path.relative(RAIZ, abs);
      if (rel.startsWith('..') || path.isAbsolute(rel) || !PUBLICAS.includes(rel.split(path.sep)[0]) || !fs.existsSync(abs) || !fs.statSync(abs).isFile()) { res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' }); return res.end('No encontré esa página.'); }
      res.writeHead(200, { 'content-type': `${TIPOS[path.extname(abs)] ?? 'application/octet-stream'}; charset=utf-8`, 'cache-control': 'no-cache', 'x-content-type-options': 'nosniff' });
      fs.createReadStream(abs).pipe(res);
    } catch (e) { if (!res.headersSent) json(res, 500, { error: e.message }); }
  });
  function apagar() {
    for (const b of bases.values()) b.cerrar();
    try { if (JSON.parse(fs.readFileSync(ESTADO, 'utf8')).token === token) fs.unlinkSync(ESTADO); } catch { /* ya no estaba */ }
    servidor.close(() => process.exit(0)); servidor.closeAllConnections();
  }
  return new Promise((ok, mal) => {
    servidor.on('error', e => { if (e.code === 'EADDRINUSE' && real < puerto + intentos) servidor.listen(++real, '127.0.0.1'); else mal(e); });
    servidor.on('listening', () => { const d = { puerto: real, pid: process.pid, token, url: `http://localhost:${real}/portal/` }; fs.writeFileSync(ESTADO, JSON.stringify(d), { mode: 0o600 }); ok({ ...d, apagar }); });
    servidor.listen(real, '127.0.0.1');
  });
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const p = await encender(); console.log(`Portal encendido en ${p.url}`);
  process.on('SIGINT', p.apagar); process.on('SIGTERM', p.apagar);
}
