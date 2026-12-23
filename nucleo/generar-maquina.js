// Paso 4c del viaje: funciones de puros números, directo a WebAssembly.
// Escribe los bytes a mano, sin ayuda de nadie: así se ve cómo el español llega a la máquina.
import { ErrorEne } from './palabras.js';

const f64 = 0x7c, i32 = 0x7f;
const uleb = n => { const b = []; do { let x = n & 0x7f; n >>>= 7; if (n) x |= 0x80; b.push(x); } while (n); return b; };
const bytesF64 = v => [...new Uint8Array(new Float64Array([v]).buffer)];
const seccion = (id, c) => [id, ...uleb(c.length), ...c];
const vector = l => [...uleb(l.length), ...l.flat()];

/** Devuelve { bytes, funciones: [{ nombre, params, pasos: [{ bytes, wat, dice, nivel }] }], omitidas } */
export function aMaquina(prog) {
  const todas = prog.ast.cuerpo.filter(n => n.k === 'Funcion'), omitidas = [];
  let aptas = todas, hechas;
  // Si una función no se puede bajar, se prueba de nuevo sin ella.
  for (;;) {
    const indice = new Map(aptas.map((f, i) => [f, i])); let mala = null;
    hechas = [];
    for (const f of aptas) { try { hechas.push(bajar(f, indice)); } catch (e) { if (!(e instanceof ErrorEne)) throw e; mala = f; omitidas.push({ nombre: f.nombre, motivo: e.message }); break; } }
    if (!mala) break;
    aptas = aptas.filter(f => f !== mala);
  }
  if (!aptas.length) return { bytes: null, funciones: [], omitidas };
  const tipos = vector(hechas.map(h => [0x60, ...vector(h.params.map(() => [f64])), 1, f64]));
  const cuerpos = vector(hechas.map(h => { const c = [...(h.locales ? [1, ...uleb(h.locales), f64] : [0]), ...h.pasos.flatMap(p => p.bytes), 0x0b]; return [...uleb(c.length), ...c]; }));
  const exporta = vector(hechas.map((h, i) => { const n = [...new TextEncoder().encode(h.nombre)]; return [...uleb(n.length), ...n, 0, ...uleb(i)]; }));
  const bytes = new Uint8Array([0, 0x61, 0x73, 0x6d, 1, 0, 0, 0, ...seccion(1, tipos), ...seccion(3, vector(hechas.map((_, i) => uleb(i)))), ...seccion(7, exporta), ...seccion(10, cuerpos)]);
  return { bytes, funciones: hechas, omitidas };
}

function bajar(f, indice) {
  const locales = new Map(f.params.map((p, i) => [p, i])), pasos = []; let nivel = 0, hondura = 0, ciclos = [], serie = 0;
  const no = (m, n) => { throw new ErrorEne(m, n?.lin ?? f.lin); };
  const P = (wat, dice, ...b) => pasos.push({ wat, dice, bytes: b.flat(), nivel });
  const local = n => { if (!locales.has(n)) locales.set(n, locales.size); return locales.get(n); };
  const abrir = (wat, dice, ...b) => { P(wat, dice, ...b); nivel++; hondura++; };
  const cerrar = () => { nivel--; hondura--; P('end', 'cierra el bloque', 0x0b); };
  const leer = n => P(`local.get ${local(n)}`, `trae «${n}»`, 0x20, uleb(local(n)));
  const guardar = n => P(`local.set ${local(n)}`, `guarda en «${n}»`, 0x21, uleb(local(n)));
  const numero = v => P(`f64.const ${v}`, `pone el número ${v}`, 0x44, bytesF64(v));
  const ARIT = { '+': ['add', 'suma', 0xa0], '-': ['sub', 'resta', 0xa1], '*': ['mul', 'multiplica', 0xa2], '/': ['div', 'divide', 0xa3] };
  const COMP = { '==': ['eq', '¿son iguales?', 0x61], '!=': ['ne', '¿son distintos?', 0x62], '<': ['lt', '¿es menor?', 0x63], '>': ['gt', '¿es mayor?', 0x64], '<=': ['le', '¿es menor o igual?', 0x65], '>=': ['ge', '¿es mayor o igual?', 0x66] };
  function num(e) {
    if (e.k === 'Numero') return numero(e.v);
    if (e.k === 'Nombre' && locales.has(e.nombre)) return leer(e.nombre);
    if (e.k === 'Unario' && e.op === '-') { num(e.a); return P('f64.neg', 'cambia el signo', 0x9a); }
    if (e.k === 'Binario' && ARIT[e.op]) { num(e.a); num(e.b); const [w, d, b] = ARIT[e.op]; return P(`f64.${w}`, d, b); }
    if (e.k === 'Binario' && e.op === 'mod') { num(e.a); num(e.b); num(e.a); num(e.b); P('f64.div', 'divide', 0xa3); P('f64.floor', 'se queda con la parte entera', 0x9c); P('f64.mul', 'multiplica', 0xa2); return P('f64.sub', 'resta: queda el residuo', 0xa1); }
    if (e.k === 'Llamada' && e.fn.inc && e.args.length === 1) {
      const n = e.fn.inc.nombre;
      if (n === 'raiz') { num(e.args[0]); return P('f64.sqrt', 'raíz cuadrada', 0x9f); }
      if (n === 'absoluto') { num(e.args[0]); return P('f64.abs', 'quita el signo', 0x99); }
    }
    if (e.k === 'Llamada' && e.fn.sim?.fn && indice.has(e.fn.sim.fn)) { e.args.forEach(num); const i = indice.get(e.fn.sim.fn); return P(`call ${i}`, `llama a «${e.fn.nombre}»`, 0x10, uleb(i)); }
    no('Solo bajan a la máquina las funciones que usan números y otras funciones de números.', e);
  }
  function logico(e) {
    if (e.k === 'Logico') return P(`i32.const ${e.v ? 1 : 0}`, e.v ? 'verdadero' : 'falso', 0x41, e.v ? 1 : 0);
    if (e.k === 'Unario' && e.op === 'no') { logico(e.a); return P('i32.eqz', 'lo contrario', 0x45); }
    if (e.k === 'Binario' && COMP[e.op]) { num(e.a); num(e.b); const [w, d, b] = COMP[e.op]; return P(`f64.${w}`, d, b); }
    if (e.k === 'Binario' && (e.op === 'y' || e.op === 'o')) {
      logico(e.a); abrir('if (result i32)', 'si se cumple…', 0x04, i32);
      if (e.op === 'y') logico(e.b); else P('i32.const 1', 'verdadero', 0x41, 1);
      nivel--; P('else', 'si no…', 0x05); nivel++;
      if (e.op === 'y') P('i32.const 0', 'falso', 0x41, 0); else logico(e.b);
      return cerrar();
    }
    no('Esta condición no es de puros números.', e);
  }
  /** Estructura común de los ciclos: bloque para salir, ciclo para volver y bloque para continuar. */
  function ciclo(sigue, cuerpo, avanza) {
    abrir('block', 'afuera: aquí se sale', 0x02, 0x40); const sale = hondura;
    abrir('loop', 'aquí vuelve cada vuelta', 0x03, 0x40); const vuelve = hondura;
    sigue(); P('i32.eqz', '¿ya terminó?', 0x45); P(`br_if ${hondura - sale}`, 'si terminó, sale', 0x0d, uleb(hondura - sale));
    abrir('block', 'el trabajo de la vuelta', 0x02, 0x40); ciclos.push({ sale, sigue: hondura }); cuerpo.forEach(i); ciclos.pop(); cerrar();
    avanza?.(); P(`br ${hondura - vuelve}`, 'vuelve a empezar', 0x0c, uleb(hondura - vuelve)); cerrar(); cerrar();
  }
  function i(n) {
    switch (n.k) {
      case 'Comentario': return;
      case 'Asignar': if (n.destino.k !== 'Nombre' || n.manejador || n.destino.sim.ambito !== f.ambito) no('Solo puede guardar en sus propias variables.', n); num(n.valor); return guardar(n.destino.nombre);
      case 'Incrementar': if (n.destino.k !== 'Nombre' || n.destino.sim.ambito !== f.ambito) no('Solo puede cambiar sus propias variables.', n); num(n.destino); num(n.valor); P(`f64.${n.signo === '+' ? 'add' : 'sub'}`, n.signo === '+' ? 'suma' : 'resta', n.signo === '+' ? 0xa0 : 0xa1); return guardar(n.destino.nombre);
      case 'Devolver': if (n.valor) num(n.valor); else numero(0); return P('return', 'devuelve el resultado', 0x0f);
      case 'Si': {
        n.ramas.forEach((r, k) => { if (k) { nivel--; P('else', 'si no…', 0x05); nivel++; } logico(r.cond); abrir('if', 'si se cumple…', 0x04, 0x40); r.cuerpo.forEach(i); });
        if (n.sino) { nivel--; P('else', 'si no…', 0x05); nivel++; n.sino.forEach(i); }
        return n.ramas.forEach(cerrar);
      }
      case 'Mientras': return ciclo(() => logico(n.cond), n.cuerpo);
      case 'Para': {
        const paso = !n.paso ? 1 : n.paso.k === 'Numero' ? n.paso.v : n.paso.k === 'Unario' && n.paso.a.k === 'Numero' ? -n.paso.a.v : no('El paso debe ser un número fijo.', n);
        const h = `(hasta ${++serie})`; num(n.desde); guardar(n.var); num(n.hasta); guardar(h);
        return ciclo(() => { leer(n.var); leer(h); P(paso > 0 ? 'f64.le' : 'f64.ge', '¿todavía no se pasa?', paso > 0 ? 0x65 : 0x66); }, n.cuerpo, () => { leer(n.var); numero(paso); P('f64.add', 'suma el paso', 0xa0); guardar(n.var); });
      }
      case 'Repetir': { const c = `(vueltas ${++serie})`; num(n.veces); guardar(c); return ciclo(() => { leer(c); numero(0); P('f64.gt', '¿quedan vueltas?', 0x64); }, n.cuerpo, () => { leer(c); numero(1); P('f64.sub', 'una vuelta menos', 0xa1); guardar(c); }); }
      case 'Romper': { const c = ciclos.at(-1); return P(`br ${hondura - c.sale}`, 'sale del ciclo', 0x0c, uleb(hondura - c.sale)); }
      case 'Continuar': { const c = ciclos.at(-1); return P(`br ${hondura - c.sigue}`, 'pasa a la siguiente vuelta', 0x0c, uleb(hondura - c.sigue)); }
    }
    no('Usa cosas que la máquina no conoce directamente, como textos, listas o pantalla.', n);
  }
  f.cuerpo.forEach(i); numero(0);
  return { nombre: f.nombre, params: f.params, pasos, locales: locales.size - f.params.length };
}
