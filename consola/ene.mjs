#!/usr/bin/env node
// La consola de Eñe.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn, spawnSync } from 'node:child_process';
import { compilar, VERSION } from '../nucleo/compilar.js';
import { ErrorEne, INCORPORADAS, CATEGORIAS, normalizar, parecida } from '../nucleo/palabras.js';
import { crearEntorno, correr } from '../nucleo/ejecucion.js';
import { empaquetar, MODULOS_PAGINA } from '../nucleo/empaquetar.js';
import { aOBJ, aSTL, aBlender } from '../nucleo/escena3d.js';
import { c, cargar, crearAnfitrion, crearTeclado, buscarPython } from './nodo.mjs';

const RAIZ = path.resolve(import.meta.dirname, '..');
const args = process.argv.slice(2);
const opcion = n => { const i = args.indexOf(`--${n}`); if (i < 0) return null; const v = args[i + 1]; args.splice(i, v && !v.startsWith('--') ? 2 : 1); return v && !v.startsWith('--') ? v : true; };
const di = (...t) => console.log(...t);

const AYUDA = `
${c(1, `Eñe ${VERSION}`)} · programa en español

  ene                               abre la consola para probar línea por línea
  ene programa.ene                  ejecuta un programa
  ene ejecutar programa.ene         lo mismo   [--sql muestra las consultas] [--con python]
  ene nuevo mi_app [tipo]           crea un programa: consola, web, datos, dibujo o 3d
  ene revisar programa.ene          busca errores y da consejos
  ene explicar programa.ene         lo cuenta en palabras, línea por línea
  ene ordenar programa.ene          acomoda la sangría y los espacios
  ene traducir programa.ene --a X   X: javascript, python o maquina
  ene construir programa.ene --para X
                                    X: web, escritorio, python, blender, obj o stl
  ene portal encender|apagar|estado el portal web
  ene ia "tu pregunta"              pregunta a la IA conectada
  ene ayuda [palabra]               esta ayuda, o la de una orden
`;
const PLANTILLAS = {
  consola: 'nombre = preguntar "¿Cómo te llamas?"\nmostrar "Hola, {nombre}"\n',
  web: 'ventana "Mi aplicación"\ntitulo "Mi aplicación"\nveces = 0\nmensaje = texto "Todavía no pulsas"\n\nboton "Púlsame" al pulsar\n  sumar 1 a veces\n  cambiar mensaje a "Van {veces}"\nfin\n',
  datos: 'conectar base "mis_datos.db"\ncrear tabla notas con texto_nota texto, importante logico\nguardar en notas {texto_nota: "Aprender Eñe", importante: verdadero}\n\npara cada n en buscar en notas ordenar por id\n  mostrar "{n.id}. {n.texto_nota}"\nfin\n',
  dibujo: 'lienzo 400, 400\ncolor_lapiz "turquesa"\nrepetir 36 veces\n  avanzar 100\n  girar 170\nfin\n',
  '3d': 'escena "noche"\npiso 10, "pasto oscuro"\nc = cubo 2, "naranja"\nmover c, 0, 1, 0\n\ncada cuadro\n  rotar c, 0, 1, 0\nfin\n',
};
const paginaDe = (prog, titulo) => empaquetar({ js: prog.javascript(), titulo, fuentes: Object.fromEntries(MODULOS_PAGINA.map(m => [m, fs.readFileSync(path.join(RAIZ, 'nucleo', `${m}.js`), 'utf8')])) });
function abrir(que) {
  if (process.env.ENE_SIN_NAVEGADOR) return;
  const [p, a] = process.platform === 'win32' ? ['rundll32', ['url.dll,FileProtocolHandler', que]] : process.platform === 'darwin' ? ['open', [que]] : ['xdg-open', [que]];
  spawn(p, a, { detached: true, stdio: 'ignore' }).on('error', () => di(`Ábrelo tú: ${que}`)).unref();
}
const leerProg = f => { if (!f) throw new ErrorEne('Falta decir qué archivo.', 0, 0, 'Por ejemplo: ene ejecutar programa.ene'); const p = cargar(f); return { ...compilar('', { ast: p.ast }), carpeta: p.carpeta, nombre: path.basename(f, '.ene') }; };

const ORDENES = {
  async ejecutar() {
    const con = opcion('con'), sql = opcion('sql'); const p = leerProg(args[0]);
    if (con === 'python') { const t = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'ene-')), `${p.nombre}.py`); fs.writeFileSync(t, p.python().completo); process.exitCode = spawnSync(buscarPython(), [t], { stdio: 'inherit', cwd: p.carpeta, env: { ...process.env, PYTHONIOENCODING: 'utf-8' } }).status ?? 1; return; }
    if (p.usos.pantalla) { const t = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'ene-')), `${p.nombre}.html`); fs.writeFileSync(t, paginaDe(p, p.nombre)); di(`Este programa usa pantalla. Lo abro en tu navegador: ${t}`); return abrir(t); }
    const teclado = crearTeclado(), h = crearAnfitrion({ carpeta: p.carpeta, teclado, verSQL: sql }), $ = crearEntorno(h);
    process.once('SIGINT', () => { $.detener(); teclado.cerrar(); di('\nPrograma detenido.'); });
    await correr(p.javascript(), $, h); if (h.fallas) process.exitCode = 1;
    const espera = setInterval(() => { if (!$.vivo) { clearInterval(espera); teclado.cerrar(); if (h.fallas) process.exitCode = 1; } }, 50);
  },
  async consola() {
    di(`${c(1, `Eñe ${VERSION}`)} · escribe una orden y pulsa Enter. «ayuda» muestra ideas, «salir» termina.`);
    const teclado = crearTeclado(), h = crearAnfitrion({ teclado }); let $ = crearEntorno(h), previos = new Map(), junta = '';
    for (;;) {
      const l = await teclado.leer(junta ? c(90, '… ') : c(36, 'ñ › ')); if (l === null) break;
      if (!junta) { const o = l.trim().toLowerCase(); if (o === 'salir') break; if (!o) continue; if (o === 'ayuda') { di('Prueba: mostrar 2 + 2   ·   x = 5   ·   repetir 3 veces … fin   ·   azar(1, 6)'); continue; } }
      junta += (junta ? '\n' : '') + l;
      try {
        const p = compilar(junta, { previos }), js = p.javascript({ repl: true }); junta = ''; previos = p.raiz.sims;
        const antes = h.fallas; await correr(js, $, h);
        if (h.fallas > antes) { const g = $.g; $ = crearEntorno(h); $.g = g; }
      } catch (e) { if (!(e instanceof ErrorEne)) throw e; if (/nunca se cierra/.test(e.message) && l.trim()) continue; junta = ''; di(c(31, e.completo())); }
    }
    $.detener(); teclado.cerrar(); di('Hasta pronto.');
  },
  nuevo() {
    const [n, tipo = 'consola'] = args; if (!n) throw new ErrorEne('Falta el nombre del programa.', 0, 0, 'Por ejemplo: ene nuevo mi_app web');
    if (!Object.hasOwn(PLANTILLAS, tipo)) throw new ErrorEne(`No conozco el tipo «${tipo}».`, 0, 0, `Puede ser: ${Object.keys(PLANTILLAS).join(', ')}.`);
    const f = n.endsWith('.ene') ? n : `${n}.ene`; if (fs.existsSync(f)) throw new ErrorEne(`Ya existe «${f}». No lo reemplazo.`);
    fs.writeFileSync(f, PLANTILLAS[tipo]); di(`Listo: ${f}\nPruébalo con: ene ${f}`);
  },
  revisar() { const p = leerProg(args[0]); di(p.avisos.length ? p.avisos.map(a => `${c(33, 'Consejo')} · línea ${a.lin}: ${a.texto}`).join('\n') : c(32, 'Todo en orden: no encontré problemas.')); },
  explicar() { leerProg(args[0]).explicacion().forEach(e => di(`${c(90, String(e.lin).padStart(4))}  ${'   '.repeat(e.nivel)}${e.texto}`)); },
  ordenar() { const f = args[0], t = leerProg(f) && compilar(fs.readFileSync(f, 'utf8')).ordenado(); fs.writeFileSync(f, t); di(`Ordenado: ${f}`); },
  traducir() {
    const a = opcion('a') ?? 'javascript', p = leerProg(args[0]);
    if (a === 'javascript') return di(p.javascript({ vista: true })); if (a === 'python') return process.stdout.write(p.python().completo);
    if (a !== 'maquina') throw new ErrorEne(`No sé traducir a «${a}».`, 0, 0, 'Puede ser: javascript, python o maquina.');
    const m = p.maquina();
    m.funciones.forEach(f => { di(c(1, `\n${f.nombre}(${f.params.join(', ')})`)); f.pasos.forEach(s => di(`${s.bytes.map(b => b.toString(16).padStart(2, '0')).join(' ').padEnd(28)}${'  '.repeat(s.nivel)}${s.wat.padEnd(24)}${c(90, s.dice)}`)); });
    m.omitidas.forEach(o => di(`\n«${o.nombre}» no baja a la máquina: ${o.motivo}`)); if (!m.funciones.length && !m.omitidas.length) di('Este programa no tiene funciones.');
  },
  async construir() {
    const para = opcion('para') ?? 'web', salida = opcion('salida'), p = leerProg(args[0]), dir = typeof salida === 'string' ? salida : 'salida'; fs.mkdirSync(dir, { recursive: true });
    const escribir = (n, t, m) => { const f = path.join(dir, n); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, t, m ? { mode: m } : {}); di(`Creado: ${f}`); };
    if (para === 'web') return escribir(`${p.nombre}.html`, paginaDe(p, p.nombre));
    if (para === 'python') return escribir(`${p.nombre}.py`, p.python().completo);
    if (para === 'escritorio') {
      const n = p.nombre; escribir(`${n}/${n}.html`, paginaDe(p, n));
      escribir(`${n}/Abrir en Windows.cmd`, `@echo off\r\nchcp 65001 >nul\r\nset "APP=%~dp0${n}.html"\r\nset "APP=%APP:\\=/%"\r\nset "APP=%APP: =%%20%"\r\nfor %%N in ("%ProgramFiles(x86)%\\Microsoft\\Edge\\Application\\msedge.exe" "%ProgramFiles%\\Microsoft\\Edge\\Application\\msedge.exe" "%ProgramFiles%\\Google\\Chrome\\Application\\chrome.exe" "%LocalAppData%\\Google\\Chrome\\Application\\chrome.exe") do if exist %%N (start "" %%N --app="file:///%APP%" & exit /b)\r\nstart "" "%~dp0${n}.html"\r\n`);
      const sh = `#!/bin/sh\ncd "$(dirname "$0")"\nurl="file://$(pwd | sed 's/ /%20/g')/${n}.html"\nfor n in google-chrome chromium chromium-browser microsoft-edge; do command -v "$n" >/dev/null 2>&1 && { "$n" --app="$url" >/dev/null 2>&1 & exit 0; }; done\n`;
      escribir(`${n}/abrir-en-linux.sh`, `${sh}xdg-open "$url"\n`, 0o755);
      return escribir(`${n}/abrir-en-mac.command`, `#!/bin/sh\ncd "$(dirname "$0")"\nurl="file://$(pwd | sed 's/ /%20/g')/${n}.html"\nopen -na "Google Chrome" --args --app="$url" 2>/dev/null || open "$url"\n`, 0o755);
    }
    const formato = { blender: [aBlender, '.blender.py'], obj: [aOBJ, '.obj'], stl: [aSTL, '.stl'] }[para];
    if (!formato) throw new ErrorEne(`No sé construir para «${para}».`, 0, 0, 'Puede ser: web, escritorio, python, blender, obj o stl.');
    const h = crearAnfitrion({ carpeta: p.carpeta, teclado: crearTeclado(), muda: true }), $ = crearEntorno(h); await correr(p.javascript(), $, h); $.detener();
    if (h.fallas) { process.exitCode = 1; return; } if (!h.escena3d) throw new ErrorEne('Este programa no crea una escena 3D.', 0, 0, 'Agrega: escena "cielo" y luego un cubo 1, "rojo"');
    escribir(p.nombre + formato[1], formato[0](h.escena3d));
  },
  async portal() {
    const { ESTADO } = await import('../servidor/portal.mjs');
    const leer = () => { try { return JSON.parse(fs.readFileSync(ESTADO, 'utf8')); } catch { return null; } };
    const vivo = async () => { const e = leer(); if (!e) return null; try { const r = await fetch(`http://127.0.0.1:${e.puerto}/api/estado`, { signal: AbortSignal.timeout(1500) }); return (await r.json()).token === e.token ? e : null; } catch { return null; } };
    const que = args[0] ?? 'encender'; let e = await vivo();
    if (que === 'estado') return di(e ? `Encendido en ${e.url}` : 'Apagado.');
    if (que === 'apagar') { if (!e) return di('El portal ya estaba apagado.'); await fetch(`http://127.0.0.1:${e.puerto}/api/apagar`, { method: 'POST', headers: { 'x-ene-token': e.token } }); return di('Portal apagado.'); }
    if (que !== 'encender') throw new ErrorEne(`No conozco «portal ${que}».`, 0, 0, 'Puede ser: encender, apagar o estado.');
    if (!e) {
      spawn(process.execPath, [path.join(RAIZ, 'servidor', 'portal.mjs')], { detached: true, stdio: 'ignore', windowsHide: true }).unref();
      for (let i = 0; i < 50 && !e; i++) { await new Promise(r => setTimeout(r, 120)); e = await vivo(); }
      if (!e) throw new ErrorEne('El portal no pudo encender.', 0, 0, 'Mira el detalle con: node servidor/portal.mjs');
      di(`Portal encendido en ${e.url}`);
    } else di(`El portal ya estaba encendido en ${e.url}`);
    di('Para apagarlo: ene portal apagar'); abrir(e.url);
  },
  async ia() { const { consultarIA } = await import('../servidor/ia.mjs'); di(await consultarIA(args.join(' '), 'explicar')); },
  ayuda() {
    if (!args[0]) return di(AYUDA); const i = INCORPORADAS[normalizar(args[0])];
    if (!i) { const s = parecida(args[0], Object.keys(INCORPORADAS)); return di(`No conozco «${args[0]}».${s ? ` ¿Quisiste decir «${s}»?` : ''}`); }
    di(`${c(1, `${i.nombre}(${i.firma})`)}\n${i.desc}\nGrupo: ${CATEGORIAS[i.cat]}`);
  },
};
ORDENES['--ayuda'] = ORDENES.ayuda;

try {
  const orden = args[0];
  if (!orden) await ORDENES.consola();
  else if (Object.hasOwn(ORDENES, orden)) { args.shift(); await ORDENES[orden](); }
  else if (orden.endsWith('.ene')) await ORDENES.ejecutar();
  else throw new ErrorEne(`No conozco la orden «${orden}».`, 0, 0, (s => (s ? `¿Quisiste decir «${s}»?` : 'Escribe «ene ayuda».'))(parecida(orden, Object.keys(ORDENES))));
} catch (e) { if (!(e instanceof ErrorEne)) throw e; console.error(c(31, e.completo())); process.exitCode = 1; }
