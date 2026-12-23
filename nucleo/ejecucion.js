// Lo que acompaña a cada programa mientras corre: reglas de suma, listas que empiezan en 1,
// errores en español, botón de detener y puentes hacia el anfitrión (navegador o consola).
import { ErrorEne, INCORPORADAS, parecida } from './palabras.js';
import { crearBd } from './datos.js';
import { Escena, Objeto3D } from './escena3d.js';

export class Detenido extends Error { constructor() { super('Programa detenido'); this.name = 'Detenido'; } }
const PROPIAS = Object.prototype;
const esFicha = v => v !== null && typeof v === 'object' && !Array.isArray(v);
const numeroTxt = n => (Number.isInteger(n) ? String(n) : Number.isFinite(n) ? String(Number(n.toPrecision(12))) : 'infinito');

export function txt(v, dentro = false) {
  if (v === null || v === undefined) return 'nada';
  switch (typeof v) {
    case 'string': return dentro ? `"${v}"` : v;
    case 'number': return numeroTxt(v);
    case 'boolean': return v ? 'verdadero' : 'falso';
    case 'function': return '(función)';
  }
  if (Array.isArray(v)) return `[${v.map(x => txt(x, true)).join(', ')}]`;
  if (v.nombreEne) return `(${v.nombreEne})`;
  return `${v.constructor !== Object && v.constructor?.name ? v.constructor.name + ' ' : ''}{${Object.entries(v).map(([k, x]) => `${k}: ${esFicha(x) && dentro ? '{…}' : txt(x, true)}`).join(', ')}}`;
}
export const tipoTxt = v => (v === null || v === undefined ? 'nada' : Array.isArray(v) ? 'una lista' : { string: 'un texto', number: 'un número', boolean: 'verdadero o falso', function: 'una función' }[typeof v] ?? 'una ficha');

/** Traduce los errores internos de JavaScript para que nunca aparezcan en inglés. */
export function traducirError(e, linea) {
  if (e instanceof ErrorEne) { if (!e.linea) e.linea = linea; return e; }
  const m = String(e?.message ?? e);
  if (e instanceof RangeError && /call stack/i.test(m)) return new ErrorEne('Una función se llama a sí misma sin parar.', linea, 0, 'Agrega una condición que la detenga: si n es 0 … devolver … fin');
  let x = /Cannot access '(.+?)' before/.exec(m); if (x) return new ErrorEne(`Usas «${x[1]}» antes de darle un valor.`, linea, 0, 'Mueve su primera línea más arriba.');
  x = /^(.+?) is not defined/.exec(m); if (x) return new ErrorEne(`No conozco «${x[1]}».`, linea);
  if (/fetch|network|ENOTFOUND|ECONN/i.test(m)) return new ErrorEne('No pude conectarme a esa dirección.', linea, 0, 'Revisa la dirección, tu internet y que el sitio permita recibir pedidos (CORS).');
  if (/JSON/.test(m)) return new ErrorEne('Ese texto no tiene el formato JSON correcto.', linea);
  return new ErrorEne(`Algo falló por dentro: ${m}`, linea);
}

export function crearEntorno(anfitrion) {
  const falla = (m, pista) => { throw new ErrorEne(m, $.l, 0, pista); };
  const num = (v, para) => (typeof v === 'number' ? v : falla(`Esperaba un número${para ? ` para ${para}` : ''} y recibí ${tipoTxt(v)}: ${txt(v, true)}.`, typeof v === 'string' && v.trim() !== '' && !isNaN(Number(v)) ? 'Conviértelo con como_numero(…).' : ''));
  const lista = (v, para) => (Array.isArray(v) ? v : falla(`«${para}» necesita una lista y recibió ${tipoTxt(v)}.`, 'Una lista se escribe así: [1, 2, 3]'));
  const cadena = (v, para) => (typeof v === 'string' ? v : falla(`«${para}» necesita un texto y recibió ${tipoTxt(v)}.`, 'Conviértelo con como_texto(…).'));
  const nums = (a, para) => { const l = a.length === 1 && Array.isArray(a[0]) ? a[0] : a; l.forEach(v => num(v, `«${para}»`)); return l; };
  let cuenta = 0, t0 = Date.now(), detenido = false, pasoLibre = null, modoPaso = null, escenaActual = null;
  const relojes = new Set();
  const macro = () => new Promise(r => { if (typeof setImmediate === 'function') setImmediate(r); else { const c = new MessageChannel(); c.port1.onmessage = () => { c.port1.close(); r(); }; c.port2.postMessage(0); } });
  const seguro = async f => { if (detenido) return; try { await f(); } catch (e) { if (!(e instanceof Detenido)) { $.detener(); anfitrion.error(traducirError(e, $.l)); } } };
  const objeto = (forma, medidas, c) => { medidas.forEach(m => num(m, `«${forma}»`)); escenaActual ?? f.escena(); return escenaActual.agregar(new Objeto3D(forma, medidas, c ?? 'turquesa')); };
  const es3D = (o, n) => (o instanceof Objeto3D ? o : falla(`«${n}» necesita un objeto 3D y recibió ${tipoTxt(o)}.`, 'Guárdalo antes: c = cubo 1, "rojo"'));

  const f = {
    preguntar: async m => { const r = await anfitrion.preguntar(txt(m ?? '')); if (detenido) throw new Detenido(); return r; },
    preguntar_numero: async m => { let t = txt(m ?? ''); for (;;) { const r = (await f.preguntar(t)).trim().replace(',', '.'); if (r !== '' && !isNaN(Number(r))) return Number(r); t = `Necesito un número. ${txt(m ?? '')}`; } },
    mayusculas: t => cadena(t, 'mayusculas').toUpperCase(), minusculas: t => cadena(t, 'minusculas').toLowerCase(),
    reemplazar: (t, a, b) => cadena(t, 'reemplazar').replaceAll(txt(a), () => txt(b)), separar: (t, s = ' ') => cadena(t, 'separar').split(s),
    unir: (l, s = ', ') => lista(l, 'unir').map(v => txt(v)).join(txt(s)), recortar: (t, a, b) => cadena(t, 'recortar').slice(num(a) - 1, b),
    limpiar_espacios: t => cadena(t, 'limpiar_espacios').trim(), como_texto: v => txt(v),
    como_numero: t => { if (typeof t === 'boolean') return t ? 1 : 0; const n = typeof t === 'number' ? t : Number(String(t ?? '').trim().replace(',', '.') || NaN); return isNaN(n) ? falla(`No puedo convertir ${txt(t, true)} en número.`) : n; },
    redondear: (n, d = 0) => { const k = 10 ** d, v = num(n, '«redondear»'); return Math.sign(v) * Math.round(Math.abs(v) * k * (1 + Number.EPSILON)) / k || 0; },
    raiz: n => (num(n, '«raiz»') < 0 ? falla('No existe la raíz cuadrada de un número negativo.') : Math.sqrt(n)), absoluto: n => Math.abs(num(n, '«absoluto»')),
    azar: (a = 1, b) => { if (b === undefined) { b = a; a = 1; } return num(a) + Math.floor(Math.random() * (num(b) - a + 1)); },
    minimo: (...a) => { const l = nums(a, 'minimo'); return l.length ? Math.min(...l) : falla('La lista está vacía: no hay un mínimo.'); },
    maximo: (...a) => { const l = nums(a, 'maximo'); return l.length ? Math.max(...l) : falla('La lista está vacía: no hay un máximo.'); },
    suma: (...a) => nums(a, 'suma').reduce((x, y) => x + y, 0), promedio: (...a) => { const l = nums(a, 'promedio'); return l.length ? l.reduce((x, y) => x + y, 0) / l.length : falla('La lista está vacía: no hay promedio.'); },
    seno: g => Math.sin(num(g) * Math.PI / 180), coseno: g => Math.cos(num(g) * Math.PI / 180),
    longitud: v => (typeof v === 'string' || Array.isArray(v) ? v.length : esFicha(v) ? Object.keys(v).length : falla(`No puedo medir ${tipoTxt(v)}.`)),
    ordenar_lista: (l, c) => [...lista(l, 'ordenar_lista')].sort((a, b) => { if (c) { a = $.prop(a, c); b = $.prop(b, c); } return typeof a === 'string' ? a.localeCompare(txt(b), 'es') : a < b ? -1 : a > b ? 1 : 0; }),
    invertir: l => [...lista(l, 'invertir')].reverse(), elegir: l => (lista(l, 'elegir').length ? l[Math.floor(Math.random() * l.length)] : falla('La lista está vacía: no hay nada que elegir.')),
    mezclar: l => { const r = [...lista(l, 'mezclar')]; for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; },
    numeros: (a, b) => { const r = []; for (let i = num(a); i <= num(b); i++) r.push(i); return r; },
    filtrar: async (l, g) => { const r = []; for (const v of lista(l, 'filtrar')) if ($.cierto(await $.llamar(g, [v], 'filtrar'))) r.push(v); return r; },
    transformar: async (l, g) => { const r = []; for (const v of lista(l, 'transformar')) r.push(await $.llamar(g, [v], 'transformar')); return r; },
    claves: o => (esFicha(o) ? Object.keys(o) : falla('«claves» necesita una ficha.')), posicion: (l, v) => (typeof l === 'string' ? l.indexOf(txt(v)) : lista(l, 'posicion').findIndex(x => $.igual(x, v))) + 1,
    esperar: s => new Promise((ok, mal) => { const t = { fin: () => mal(new Detenido()) }; t.id = setTimeout(() => { relojes.delete(t); ok(null); }, num(s, '«esperar»') * 1000); relojes.add(t); }),
    fecha: () => { const d = new Date(); return [d.getDate(), d.getMonth() + 1, d.getFullYear()].map(n => String(n).padStart(2, '0')).join('/'); },
    hora: () => { const d = new Date(); return [d.getHours(), d.getMinutes(), d.getSeconds()].map(n => String(n).padStart(2, '0')).join(':'); },
    pedir: async u => { const r = await fetch(String(u)); if (!r.ok) falla(`El sitio respondió con un error (${r.status}).`); const t = await r.text(); try { return JSON.parse(t); } catch { return t; } },
    a_json: v => JSON.stringify(v, null, 2), de_json: t => JSON.parse(cadena(t, 'de_json')),
    leer_archivo: r => anfitrion.leer(txt(r)), escribir_archivo: (r, t) => anfitrion.escribir(txt(r), txt(t)),
    escena: fondo => { escenaActual = new Escena(fondo ?? 'cielo'); anfitrion.escena?.(escenaActual); return escenaActual; },
    cubo: (l = 1, c) => objeto('caja', [l, l, l], c), caja: (a = 1, h = 1, p = 1, c) => objeto('caja', [a, h, p], c), esfera: (r = 0.5, c) => objeto('esfera', [r], c),
    cilindro: (r = 0.5, h = 1, c) => objeto('cilindro', [r, h], c), cono: (r = 0.5, h = 1, c) => objeto('cono', [r, h], c), piramide: (b = 1, h = 1, c) => objeto('piramide', [b, h], c),
    rosquilla: (r = 1, g = 0.3, c) => objeto('rosquilla', [r, g], c), piso: (t = 10, c) => { const o = objeto('caja', [t, 0.05, t], c ?? 'gris claro'); o.y = -0.025; return o; },
    mover: (o, x = 0, y = 0, z = 0) => { Object.assign(es3D(o, 'mover'), { x: num(x), y: num(y), z: num(z) }); return o; },
    rotar: (o, x = 0, y = 0, z = 0) => { es3D(o, 'rotar'); o.giro_x += num(x); o.giro_y += num(y); o.giro_z += num(z); return o; },
    escalar: (o, k = 1) => { es3D(o, 'escalar').escala *= num(k); return o; }, camara: (x, y, z) => { escenaActual ?? f.escena(); escenaActual.camara = [num(x), num(y), num(z)]; return null; },
  };
  for (const n in INCORPORADAS) f[n] ??= () => falla(`«${n}» necesita una pantalla.`, 'Ejecuta este programa en el portal, o conviértelo en página: ene construir programa.ene --para web');

  const $ = {
    l: 0, f, g: {}, txt, num,
    mostrar: (...a) => { anfitrion.mostrar(a.map(v => txt(v)).join(' ')); }, eco: v => { if (v !== null && v !== undefined) $.mostrar(v); },
    cierto: v => (Array.isArray(v) ? v.length > 0 : Boolean(v)),
    sumar(a, b) {
      if (typeof a === 'number' && typeof b === 'number') return a + b;
      if (typeof a === 'string' || typeof b === 'string') return txt(a) + txt(b);
      if (Array.isArray(a) && Array.isArray(b)) return [...a, ...b];
      return falla(`No puedo sumar ${tipoTxt(a)} con ${tipoTxt(b)}.`, Array.isArray(a) ? 'Para agregar un elemento usa: agregar x a lista' : '');
    },
    restar: (a, b) => num(a, 'restar') - num(b, 'restar'), por: (a, b) => num(a, 'multiplicar') * num(b, 'multiplicar'), elevar: (a, b) => num(a, 'elevar') ** num(b, 'elevar'),
    entre: (a, b) => (num(b, 'dividir') === 0 ? falla('No se puede dividir entre cero.') : num(a, 'dividir') / b), mod: (a, b) => (num(b, 'mod') === 0 ? falla('No se puede dividir entre cero.') : num(a, 'mod') - b * Math.floor(a / b)),
    compara(a, op, b) {
      if (typeof a !== typeof b || !['number', 'string'].includes(typeof a)) falla(`No puedo comparar ${tipoTxt(a)} con ${tipoTxt(b)}.`, 'Con < y > se comparan dos números o dos textos.');
      if (typeof a === 'string') { a = a.localeCompare(b, 'es'); b = 0; }
      return op === '<' ? a < b : op === '>' ? a > b : op === '<=' ? a <= b : a >= b;
    },
    igual(a, b) {
      if (a === b || (a ?? null) === (b ?? null)) return true;
      if (Array.isArray(a) && Array.isArray(b)) return a.length === b.length && a.every((v, i) => $.igual(v, b[i]));
      if (a?.constructor === Object && b?.constructor === Object) { const k = Object.keys(a); return k.length === Object.keys(b).length && k.every(c => Object.hasOwn(b, c) && $.igual(a[c], b[c])); }
      return false;
    },
    contiene: (a, b) => (typeof a === 'string' ? a.includes(txt(b)) : Array.isArray(a) ? a.some(v => $.igual(v, b)) : esFicha(a) ? Object.hasOwn(a, txt(b)) : falla(`No puedo buscar dentro de ${tipoTxt(a)}.`)),
    en(o, i) {
      if (Array.isArray(o) || typeof o === 'string') { const k = $.lugar(o, i); return typeof o === 'string' ? o[k] : o[k] ?? null; }
      return $.prop(o, txt(i));
    },
    lugar(o, i) {
      num(i, 'la posición'); const n = o.length, q = typeof o === 'string' ? 'El texto' : 'La lista';
      if (!Number.isInteger(i) || i < 1 || i > n) falla(n ? `${q} tiene ${n} ${n === 1 ? 'elemento' : 'elementos'} y pediste el ${txt(i)}.` : `${q} está vacía.`.replace('El texto está vacía', 'El texto está vacío'), 'En Eñe se cuenta desde 1.');
      return i - 1;
    },
    ponerEn(o, i, v) { if (Array.isArray(o)) o[$.lugar(o, i)] = v; else $.poner(o, txt(i), v); },
    prop(o, p) {
      if (o === null || o === undefined) falla(`Quieres leer «${p}» de algo que es nada.`, 'Revisa que la búsqueda o la variable tenga un valor.');
      if (p === 'longitud' && (Array.isArray(o) || typeof o === 'string')) return o.length;
      if (typeof o !== 'object') falla(`${tipoTxt(o)[0].toUpperCase() + tipoTxt(o).slice(1)} no tiene «${p}».`);
      if (Array.isArray(o)) falla(`Una lista no tiene «${p}».`, `Elige primero un elemento: lista[1].${p}`);
      return p in o && !(p in PROPIAS && !Object.hasOwn(o, p)) ? o[p] ?? null : null;
    },
    poner(o, p, v) {
      if (o === null || typeof o !== 'object') falla(`No puedo guardar «${p}» en ${tipoTxt(o)}.`, 'Crea antes una ficha: persona = {nombre: "Ana"}');
      if (p === '__proto__' || p === 'constructor') falla(`«${p}» no se puede cambiar.`);
      if (o.nombreEne && !(p in o)) { const s = parecida(p, Object.keys(Object.getOwnPropertyDescriptors(Object.getPrototypeOf(o)))); falla(`Este elemento no tiene «${p}».`, s ? `¿Quisiste decir «${s}»?` : ''); }
      o[p] = v;
    },
    async metodo(o, n, args) { const m = $.prop(o, n); if (typeof m !== 'function') falla(`«${n}» no es algo que se pueda ejecutar.`); return (await m.apply(o, args)) ?? null; },
    async llamar(g, args, n) { if (typeof g !== 'function') falla(`«${n}» no es una función.`); return (await g(...args)) ?? null; },
    recorrer: v => (Array.isArray(v) ? [...v] : typeof v === 'string' ? [...v] : esFicha(v) ? Object.keys(v) : falla(`No puedo recorrer ${tipoTxt(v)}.`, 'Usa una lista, un texto o una ficha.')),
    veces: n => num(n, '«repetir»'), pasoCiclo: n => (num(n, 'el paso') === 0 ? falla('El paso no puede ser 0: el ciclo nunca avanzaría.') : n),
    agregar: (l, v) => { lista(l, 'agregar').push(v); }, quitar: (l, v) => { const i = lista(l, 'quitar').findIndex(x => $.igual(x, v)); if (i >= 0) l.splice(i, 1); },
    problema(e) { if (e instanceof Detenido) throw e; const x = traducirError(e, $.l); return x.message; },

    // ---------- control: todo programa se puede detener ----------
    tic: () => !(++cuenta & 127) && Date.now() - t0 > 12,
    async respirar() { await macro(); t0 = Date.now(); if (detenido) throw new Detenido(); },
    async paso(linea, foto) {
      if (detenido) throw new Detenido();
      $.l = linea; if (!modoPaso) return;
      const v = {}; try { for (const [k, x] of Object.entries(foto())) v[k] = txt(x, true); } catch { /* aún sin valor */ }
      anfitrion.paso(linea, v);
      if (modoPaso === 'manual') await new Promise(r => { pasoLibre = r; }); else await f.esperar(modoPaso);
      if (detenido) throw new Detenido();
    },
    modo(m) { modoPaso = m; pasoLibre?.(); pasoLibre = null; }, seguir() { pasoLibre?.(); pasoLibre = null; },
    detener() { detenido = true; for (const r of relojes) { clearTimeout(r.id); clearInterval(r.id); r.fin?.(); } relojes.clear(); pasoLibre?.(); },
    get vivo() { return relojes.size > 0; },
    cada(s, g) { let ocupado = false; const r = { id: setInterval(async () => { if (ocupado) return; ocupado = true; await seguro(g); ocupado = false; }, Math.max(1, num(s, '«cada»') * 1000)) }; relojes.add(r); },
    cadaCuadro(g) {
      if (anfitrion.sinCuadros) return;
      const pedir = typeof requestAnimationFrame === 'function' ? requestAnimationFrame : h => setTimeout(h, 16), r = {}; relojes.add(r);
      const vuelta = async () => { if (detenido) return; await seguro(g); pedir(vuelta); }; pedir(vuelta);
    },
    seguro,
    evento: () => f.boton(), abrir: () => f.boton(), entrar: () => f.boton(), cerrar() {}, cambiar: () => f.boton(),
    bd: crearBd({ abrirMotor: r => anfitrion.motor(r), alEjecutar: s => anfitrion.sql?.(s) }),
    ia: p => anfitrion.ia(txt(p)), python: c => anfitrion.python(c), importar: r => anfitrion.importar(r),
  };
  anfitrion.instalar?.($);
  return $;
}

const Asincrona = (async () => {}).constructor;
/** Ejecuta JavaScript ya generado. Devuelve cuando termina la parte principal. */
export async function correr(js, $, anfitrion) {
  try { await new Asincrona('$', `"use strict";\n${js}`)($); return true; }
  catch (e) { if (e instanceof Detenido) return false; $.detener(); anfitrion.error(traducirError(e, $.l)); return false; }
}
