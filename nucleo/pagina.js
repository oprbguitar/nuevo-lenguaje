// Anfitrión para páginas sueltas: el programa vive solo en un archivo HTML, sin portal ni servidor.
import { crearEntorno, correr } from './ejecucion.js';
import { instalarWeb, ESTILO } from './web.js';
import { MotorMemoria } from './datos.js';
import { ErrorEne } from './palabras.js';

export async function arrancar(js, nombre = 'programa') {
  const st = document.createElement('style');
  st.textContent = ESTILO + '.ene-consola{font:15px/1.6 "IBM Plex Mono",Consolas,monospace;padding:0 20px 20px;white-space:pre-wrap;overflow-wrap:anywhere}.ene-consola:empty{display:none}.ene-consola .mal{color:#b02525;font-weight:600}.ene-consola form{display:flex;gap:8px;flex-wrap:wrap}.ene-consola input{font:inherit;padding:8px;min-height:44px;border:1px solid #71808d;border-radius:8px}.ene-consola button{font:600 15px inherit;padding:8px 14px;min-height:44px;border:1px solid #0b7f5d;border-radius:8px;background:#0ca678;color:#12181f}';
  document.head.append(st); document.body.style.margin = '0';
  const raiz = document.createElement('main'), con = document.createElement('section'); raiz.className = 'ene'; raiz.style.minHeight = '0'; con.className = 'ene-consola'; con.setAttribute('aria-live', 'polite'); document.body.append(raiz, con);
  const linea = (t, c) => { const d = document.createElement('div'); d.textContent = t; if (c) d.className = c; con.append(d); };
  let web;
  const no = q => async () => { throw new ErrorEne(`${q} no está disponible en una página suelta.`); };
  const anfitrion = {
    mostrar: t => linea(t), error: e => linea(e.completo(), 'mal'), escena: e => web.escena(e),
    preguntar: m => new Promise(ok => {
      const f = document.createElement('form'), l = document.createElement('label'), i = document.createElement('input'), b = document.createElement('button');
      l.textContent = m + ' '; l.append(i); b.textContent = 'Responder'; f.append(l, b); con.append(f); i.focus();
      f.onsubmit = ev => { ev.preventDefault(); f.remove(); linea(`${m} ${i.value}`); ok(i.value); };
    }),
    motor: async ruta => { if (!ruta || ruta === 'memoria') return new MotorMemoria(); const k = `ene:${nombre}:${ruta}`; let inicial = null; try { inicial = JSON.parse(localStorage.getItem(k)); } catch { /* sin memoria guardada */ } return new MotorMemoria({ inicial, guardar: t => { try { localStorage.setItem(k, JSON.stringify(t)); } catch { /* sin permiso para guardar */ } } }); },
    ia: no('La inteligencia artificial (para no exponer tu clave)'), python: no('Python'), leer: no('Leer archivos'), escribir: no('Escribir archivos'), importar: r => import(r),
  };
  const $ = crearEntorno(anfitrion); web = instalarWeb($, raiz);
  await correr(js, $, anfitrion);
}
