// Anfitrión para la consola: conecta los programas con el teclado, los archivos, SQLite, Python y la IA.
import fs from 'node:fs';
import path from 'node:path';
import readline from 'node:readline';
import { pathToFileURL } from 'node:url';
import { spawnSync } from 'node:child_process';
import { ErrorEne } from '../nucleo/palabras.js';
import { MotorMemoria } from '../nucleo/datos.js';
import { analizar, compilar } from '../nucleo/compilar.js';

export const c = (n, t) => (process.stdout.isTTY && !process.env.NO_COLOR ? `\x1b[${n}m${t}\x1b[0m` : t);

/** Lector de líneas que sirve con teclado y con entrada redirigida. */
export function crearTeclado() {
  let rl = null, cerrado = false; const lineas = [], esperan = [];
  const abrir = () => { if (rl) return; rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: process.stdin.isTTY }); rl.on('line', l => { const e = esperan.shift(); if (e) e(l); else lineas.push(l); }); rl.on('close', () => { cerrado = true; esperan.splice(0).forEach(e => e(null)); }); };
  return { leer(m) { abrir(); if (process.stdin.isTTY) { rl.setPrompt(m); rl.prompt(); } else process.stdout.write(m); return new Promise(ok => { if (lineas.length) ok(lineas.shift()); else if (cerrado) ok(null); else esperan.push(ok); }); }, cerrar() { rl?.close(); } };
}
export function buscarPython() {
  for (const p of process.platform === 'win32' ? ['python', 'py', 'python3'] : ['python3', 'python']) { const r = spawnSync(p, ['--version'], { encoding: 'utf8' }); if (r.status === 0) return p; }
  throw new ErrorEne('No encontré Python en este equipo.', 0, 0, 'Instálalo desde python.org para usar esta parte.');
}
export function crearAnfitrion({ carpeta = process.cwd(), teclado, verSQL = false, muda = false } = {}) {
  const en = r => path.resolve(carpeta, r); let escena = null;
  const h = {
    fallas: 0, get escena3d() { return escena; },
    mostrar: t => { if (!muda) console.log(t); }, error: e => { h.fallas++; console.error(c(31, e.completo())); }, sql: s => { if (verSQL) console.log(c(90, `  SQL › ${s}`)); },
    preguntar: async m => { const r = await teclado.leer(`${m} `); if (r === null) throw new ErrorEne('Se acabó la entrada y el programa todavía esperaba una respuesta.'); return r; },
    escena: e => { escena = e; }, sinCuadros: true,
    async motor(ruta) {
      if (!ruta || ruta === 'memoria') return new MotorMemoria();
      if (ruta.endsWith('.json')) { const a = en(ruta); return new MotorMemoria({ inicial: fs.existsSync(a) ? JSON.parse(fs.readFileSync(a, 'utf8')) : null, guardar: t => fs.writeFileSync(a, JSON.stringify(t, null, 2)) }); }
      const { MotorSQLite } = await import('../servidor/sqlite.mjs'); return new MotorSQLite(en(ruta.endsWith('.db') ? ruta : `${ruta}.db`));
    },
    ia: async p => (await import('../servidor/ia.mjs')).consultarIA(p),
    python: async cod => { const r = spawnSync(buscarPython(), ['-c', cod], { encoding: 'utf8', cwd: carpeta, env: { ...process.env, PYTHONIOENCODING: 'utf-8' } }); if (r.stdout) h.mostrar(r.stdout.replace(/\r?\n$/, '')); if (r.status) throw new ErrorEne(`Python encontró un problema: ${r.stderr.trim().split('\n').at(-1)}`); return null; },
    importar: r => import(/^\.{0,2}\//.test(r) ? pathToFileURL(en(r)).href : r),
    leer: async r => { try { return fs.readFileSync(en(r), 'utf8'); } catch { throw new ErrorEne(`No pude leer el archivo «${r}».`, 0, 0, 'Revisa el nombre y la carpeta.'); } },
    escribir: async (r, t) => { fs.writeFileSync(en(r), t); return null; },
  };
  if (muda) h.instalar = $ => {
    // Para construir escenas sin pantalla: lo que dibuja se acepta, pero no hace nada.
    for (const n of ['ventana', 'titulo', 'subtitulo', 'texto', 'boton', 'campo', 'campo_numero', 'casilla', 'opciones', 'imagen', 'enlace', 'mostrar_tabla', 'grafico', 'limpiar', 'aviso']) $.f[n] = () => ({ valor: 0 });
    $.f.esperar = async () => null; $.cada = $.evento = $.entrar = $.cerrar = $.cambiar = () => {}; $.abrir = () => ({});
  };
  return h;
}

/** Lee un programa y resuelve sus «usar "otro.ene"». */
export function cargar(archivo, vistos = new Set()) {
  const abs = path.resolve(archivo);
  if (!fs.existsSync(abs)) throw new ErrorEne(`No encontré el archivo «${archivo}».`);
  vistos.add(abs);
  const fuente = fs.readFileSync(abs, 'utf8').replace(/^\uFEFF/, ''), ast = analizar(fuente);
  ast.cuerpo = ast.cuerpo.flatMap(n => {
    if (n.k !== 'Usar' || n.lenguaje !== 'ene') return [n];
    const otro = path.resolve(path.dirname(abs), n.ruta.endsWith('.ene') ? n.ruta : `${n.ruta}.ene`);
    if (vistos.has(otro)) return [];
    try { const a = cargar(otro, vistos).ast; compilar('', { ast: structuredClone(a) }); return a.cuerpo; }
    catch (e) { if (!(e instanceof ErrorEne)) throw e; throw new ErrorEne(`En «${n.ruta}», línea ${e.linea}: ${e.message}`, n.lin, 1, e.pista); }
  });
  return { fuente, ast, carpeta: path.dirname(abs) };
}
