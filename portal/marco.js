// Aquí corre el programa, aislado del portal: no puede leer la clave de IA ni apagar nada.
// Todo lo que necesita del exterior lo pide por mensajes.
import { crearEntorno, correr } from '../nucleo/ejecucion.js';
import { instalarWeb, ESTILO } from '../nucleo/web.js';
import { MotorMemoria } from '../nucleo/datos.js';
import { ErrorEne } from '../nucleo/palabras.js';
import { aOBJ, aSTL, aBlender } from '../nucleo/escena3d.js';

const st = document.createElement('style'); st.textContent = ESTILO; document.head.append(st);
const enviar = (tipo, d = {}) => parent.postMessage({ ene: 1, tipo, ...d }, '*');
const esperas = new Map(); let serie = 0, cola = [], $ = null, web = null;
const pedir = (tipo, d) => new Promise((ok, mal) => { esperas.set(++serie, { ok, mal }); vaciar(); enviar(tipo, { ...d, id: serie }); });
const vaciar = () => { if (cola.length) { enviar('mostrar', { lineas: cola }); cola = []; } };
const anfitrion = {
  mostrar: t => { if (!cola.length) setTimeout(vaciar, 16); cola.push(t); if (cola.length > 500) vaciar(); },
  error: e => { vaciar(); enviar('error', { mensaje: e.message, linea: e.linea, pista: e.pista }); },
  preguntar: m => pedir('preguntar', { mensaje: m }), ia: p => pedir('ia', { pregunta: p }), sql: s => enviar('sql', { sql: s }), paso: (linea, variables) => { vaciar(); enviar('paso', { linea, variables }); },
  escena: e => { web.escena(e); enviar('escena'); },
  motor: async ruta => (!ruta || ruta === 'memoria' ? new MotorMemoria() : { ejecutar: op => pedir('bd', { base: ruta, op }) }),
  python: async () => { throw new ErrorEne('Los trozos de Python se ejecutan desde la consola.', 0, 0, 'Guarda el programa y usa: ene ejecutar programa.ene'); },
  importar: async () => { throw new ErrorEne('«usar javascript» se ejecuta desde la consola.', 0, 0, 'Guarda el programa y usa: ene ejecutar programa.ene'); },
};
addEventListener('message', async ev => {
  if (ev.source !== parent || !ev.data?.ene) return; const d = ev.data;
  if (d.tipo === 'correr') {
    $ = crearEntorno(anfitrion); web = instalarWeb($, document.getElementById('raiz')); if (d.modo) $.modo(d.modo);
    const termino = await correr(d.js, $, anfitrion); vaciar(); enviar('fin', { termino });
  } else if (d.tipo === 'respuesta') { const e = esperas.get(d.id); esperas.delete(d.id); if (!e) return; if (d.error) e.mal(new ErrorEne(d.error, 0, 0, d.pista)); else e.ok(d.valor); }
  else if (d.tipo === 'seguir') $?.seguir(); else if (d.tipo === 'modo') $?.modo(d.modo);
  else if (d.tipo === 'exportar') { const e = web?.escena3d; enviar('exportado', { formato: d.formato, texto: e ? { obj: aOBJ, stl: aSTL, blender: aBlender }[d.formato](e) : null }); }
});
addEventListener('keydown', e => { if (e.key === 'Escape') enviar('escape'); });
enviar('listo');
