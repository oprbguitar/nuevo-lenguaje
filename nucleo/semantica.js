// Paso 3 del viaje: comprobar que el programa tenga sentido antes de ejecutarlo.
// Resuelve nombres, deduce tipos simples, decide qué funciones deben «esperar» y junta consejos.
import { ErrorEne, INCORPORADAS, RESERVADAS, normalizar, parecida } from './palabras.js';

const ASINCRONAS = new Set(['Repetir', 'Para', 'ParaCada', 'Mientras', 'CrearTabla', 'GuardarEn', 'Actualizar', 'BorrarDe', 'Conectar', 'Consulta', 'ConsultarIA', 'Crudo']);

/** Hijos de un nodo, separando expresiones e instrucciones. */
export function hijos(n) {
  const e = [], s = [];
  const ex = (...xs) => { for (const x of xs) if (x) e.push(x); };
  switch (n.k) {
    case 'Mostrar': ex(...n.args); break;
    case 'Asignar': ex(n.valor, n.destino); break;
    case 'Expresion': ex(n.expr); break;
    case 'Incrementar': ex(n.valor, n.destino); break;
    case 'Si': n.ramas.forEach(r => { ex(r.cond); s.push(r.cuerpo); }); if (n.sino) s.push(n.sino); break;
    case 'Repetir': ex(n.veces); s.push(n.cuerpo); break;
    case 'Mientras': ex(n.cond); s.push(n.cuerpo); break;
    case 'Para': ex(n.desde, n.hasta, n.paso); s.push(n.cuerpo); break;
    case 'ParaCada': ex(n.lista); s.push(n.cuerpo); break;
    case 'Cada': ex(n.valor); s.push(n.cuerpo); break;
    case 'Evento': case 'Dentro': ex(n.objetivo); s.push(n.cuerpo); break;
    case 'Programa': case 'Contenedor': case 'Funcion': case 'Anonima': s.push(n.cuerpo); break;
    case 'Molde': s.push(n.metodos); break;
    case 'Devolver': ex(n.valor); break;
    case 'Intentar': s.push(n.cuerpo, n.falla); break;
    case 'Agregar': case 'Quitar': ex(n.valor, n.lista); break;
    case 'Cambiar': ex(n.destino, n.valor); break;
    case 'GuardarEn': ex(n.valor); break;
    case 'Actualizar': ex(n.donde, n.valor); break;
    case 'BorrarDe': ex(n.donde); break;
    case 'Conectar': ex(n.ruta); break;
    case 'Texto': n.partes.forEach(p => ex(p.e)); break;
    case 'Lista': ex(...n.items); break;
    case 'Ficha': n.pares.forEach(p => ex(p[1])); break;
    case 'Miembro': ex(n.obj); break;
    case 'Indice': ex(n.obj, n.i); break;
    case 'Llamada': ex(n.fn, ...n.args); break;
    case 'Nuevo': ex(...n.args); break;
    case 'Unario': ex(n.a); break;
    case 'Binario': ex(n.a, n.b); break;
    case 'Consulta': ex(n.donde, n.limite); break;
    case 'ConsultarIA': ex(n.pregunta); break;
  }
  if (n.manejador) s.push(n.manejador.cuerpo);
  return { e, s };
}
export function recorrer(n, f) { if (f(n) === false) return; const h = hijos(n); h.e.forEach(x => recorrer(x, f)); h.s.forEach(b => b.forEach(x => recorrer(x, f))); }

export function revisar(ast, { previos = null } = {}) {
  const avisos = [], ambitos = [], tablas = {}, simbolos = [], consultas = [];
  const usos = { pantalla: false, tres: false, datos: false, ia: false, consola: false, archivos: false, crudo: new Set() };
  let linea = 0;
  const falla = (m, pista, n) => { throw new ErrorEne(m, n?.lin ?? linea, n?.col ?? 0, pista); };
  const avisar = (texto, lin = linea) => avisos.push({ lin, texto });

  recorrer(ast, n => { if (n.k === 'CrearTabla') tablas[n.nombre] = n.columnas.map(c => c[0]); if (n.k === 'Crudo') usos.crudo.add(n.lenguaje); });

  const nuevoEnv = (padre, ambito) => ({ padre, ambito, sims: new Map() });
  const buscar = (env, nombre) => { for (let e = env; e; e = e.padre) if (e.sims.has(nombre)) return e.sims.get(nombre); return null; };
  const visibles = env => { const v = []; for (let e = env; e; e = e.padre) v.push(...e.sims.keys()); return v; };
  function declarar(env, nombre, clase, extra = {}) {
    const ya = env.sims.get(nombre);
    if (ya) { if (ya.clase !== clase && (ya.fn || clase === 'funcion' || clase === 'molde')) falla(`El nombre «${nombre}» se usa a la vez para dos cosas distintas.`, 'Ponle otro nombre a una de ellas.'); return ya; }
    const s = { nombre, clase, ambito: env.ambito, global: env.ambito.global && clase !== 'bucle', asignaciones: [], usos: 0, lin: linea, ...extra };
    env.sims.set(nombre, s); simbolos.push(s); return s;
  }

  /** Primera pasada: qué nombres nacen en esta función. */
  function recolectar(cuerpo, env, bucles) {
    for (const n of cuerpo) {
      linea = n.lin ?? linea;
      if (n.k === 'Funcion') declarar(env, n.nombre, 'funcion', { fn: n });
      else if (n.k === 'Molde') declarar(env, n.nombre, 'molde', { molde: n });
      else if (n.k === 'Usar' && n.alias) declarar(env, n.alias, 'modulo');
      else if (n.k === 'Contenedor') { if (n.nombre) declarar(env, n.nombre, 'var').libre = true; recolectar(n.cuerpo, env, bucles); }
      else if (n.k === 'Asignar' && n.destino.k === 'Nombre') {
        const nom = n.destino.nombre;
        if (bucles.includes(nom)) continue;
        if (n.crear || !buscar(env, nom)) { const s = declarar(env, nom, 'var'); if (n.constante) s.constante = true; }
      } else if (['Si', 'Repetir', 'Mientras', 'Dentro'].includes(n.k)) hijos(n).s.forEach(b => recolectar(b, env, bucles));
      else if (n.k === 'Para' || n.k === 'ParaCada') recolectar(n.cuerpo, env, [...bucles, n.var]);
      else if (n.k === 'Intentar') { recolectar(n.cuerpo, env, bucles); recolectar(n.falla, env, [...bucles, n.error]); }
    }
  }

  function ambitoFuncion(nodo, cuerpo, params, padre, extra = {}) {
    const a = { nodo, padre: padre?.ambito, global: !padre, sims: null, asinc: false, llama: new Set(), exteriores: new Set(), ...extra };
    const env = nuevoEnv(padre, a);
    a.sims = env.sims; nodo.ambito = a; ambitos.push(a);
    if (previos && !padre) for (const [k, v] of previos) env.sims.set(k, v);
    params.forEach(p => declarar(env, p, 'param'));
    recolectar(cuerpo, env, []);
    bloque(cuerpo, env, { bucle: false });
    return a;
  }

  function bloque(cuerpo, env, ctx) {
    let cortado = null;
    for (const n of cuerpo) {
      linea = n.lin ?? linea;
      if (cortado && n.k !== 'Comentario') { avisar(`Esta línea nunca se ejecuta, porque antes hay un «${cortado}».`); cortado = null; }
      instruccion(n, env, ctx);
      if (['Devolver', 'Romper', 'Continuar'].includes(n.k)) cortado = n.k.toLowerCase();
    }
  }
  const conVar = (env, nombre, tipo) => { const e = nuevoEnv(env, env.ambito); if (nombre) declarar(e, nombre, 'bucle', { tipoFijo: tipo }).usos++; return e; };

  function asignar(dest, valor, env, n) {
    if (dest.k !== 'Nombre') return expr(dest, env);
    const s = buscar(env, dest.nombre);
    if (!s) falla(`La variable «${dest.nombre}» todavía no existe.`, `Créala antes: ${dest.nombre} = 0`, dest);
    if (s.clase === 'funcion' || s.clase === 'molde') falla(`«${s.nombre}» ya es una función o un molde; no puede guardar un valor.`, 'Usa otro nombre.', dest);
    if (s.constante && s.asignaciones.length) falla(`«${s.nombre}» es una constante y no puede cambiar.`, 'Si necesitas cambiarla, créala sin la palabra «constante».', dest);
    s.asignaciones.push(valor); dest.sim = s;
    if (s.ambito !== env.ambito) env.ambito.exteriores.add(s);
  }

  function instruccion(n, env, ctx) {
    const a = env.ambito;
    if (ASINCRONAS.has(n.k)) a.asinc = true;
    switch (n.k) {
      case 'Asignar': expr(n.valor, env); asignar(n.destino, n.valor, env, n); break;
      case 'Incrementar': expr(n.valor, env); if (n.destino.k === 'Nombre') expr(n.destino, env); asignar(n.destino, { k: 'Binario', op: n.signo, a: n.destino, b: n.valor }, env, n); break;
      case 'Mostrar': usos.consola = true; n.args.forEach(x => expr(x, env)); break;
      case 'Expresion': expr(n.expr, env); break;
      case 'Si': n.ramas.forEach(r => { expr(r.cond, env); bloque(r.cuerpo, env, ctx); }); if (n.sino) bloque(n.sino, env, ctx); break;
      case 'Repetir': expr(n.veces, env); bloque(n.cuerpo, env, { bucle: true }); break;
      case 'Mientras': {
        expr(n.cond, env); bloque(n.cuerpo, env, { bucle: true });
        let sale = false; n.cuerpo.forEach(x => recorrer(x, y => { if (y.k === 'Romper' || y.k === 'Devolver') sale = true; }));
        if (n.cond.k === 'Logico' && n.cond.v && !sale) avisar('Este ciclo no termina nunca: no tiene «romper».', n.lin);
        break;
      }
      case 'Para': {
        expr(n.desde, env); expr(n.hasta, env); if (n.paso) expr(n.paso, env);
        if (!n.paso && n.desde.k === 'Numero' && n.hasta.k === 'Numero' && n.desde.v > n.hasta.v) avisar(`Este ciclo no dará ninguna vuelta: va de ${n.desde.v} a ${n.hasta.v}. Para contar hacia atrás agrega «paso -1».`, n.lin);
        bloque(n.cuerpo, conVar(env, n.var, 'num'), { bucle: true }); break;
      }
      case 'ParaCada': expr(n.lista, env); bloque(n.cuerpo, conVar(env, n.var, null), { bucle: true }); break;
      case 'Cada': if (n.valor) expr(n.valor, env); usos.temporizador = true; ambitoFuncion(n, n.cuerpo, [], env, { evento: true }); break;
      case 'Evento':
        usos.pantalla = true; expr(n.objetivo, env); ambitoFuncion(n, n.cuerpo, [], env, { evento: true }); break;
      case 'Dentro': usos.pantalla = true; expr(n.objetivo, env); bloque(n.cuerpo, env, ctx); break;
      case 'Contenedor': usos.pantalla = true; if (n.nombre) { n.sim = buscar(env, n.nombre); n.sim.usos++; } bloque(n.cuerpo, env, ctx); break;
      case 'Funcion': n.sim = buscar(env, n.nombre); ambitoFuncion(n, n.cuerpo, n.params, env); break;
      case 'Molde':
        n.sim = buscar(env, n.nombre);
        for (const m of n.metodos) if (m.k === 'Funcion') { linea = m.lin; ambitoFuncion(m, m.cuerpo, m.params, env, { asinc: true, metodo: true }); }
        break;
      case 'Devolver': if (a.global) falla('«devolver» solo funciona dentro de una función.', 'Para terminar un ciclo usa «romper».', n); if (n.valor) expr(n.valor, env); break;
      case 'Romper': case 'Continuar': if (!ctx.bucle) falla(`«${n.k.toLowerCase()}» solo funciona dentro de un ciclo.`, 'Los ciclos son: repetir, para, para cada y mientras.', n); break;
      case 'Intentar': bloque(n.cuerpo, env, ctx); bloque(n.falla, conVar(env, n.error, 'txt'), ctx); break;
      case 'Agregar': case 'Quitar': expr(n.valor, env); expr(n.lista, env); break;
      case 'Cambiar': expr(n.destino, env); expr(n.valor, env); break;
      case 'CrearTabla': case 'Conectar': usos.datos = true; if (n.ruta) expr(n.ruta, env); break;
      case 'GuardarEn': case 'Actualizar': case 'BorrarDe': {
        usos.datos = true; if (n.valor) { expr(n.valor, env); columnasDe(n.valor, n.tabla); }
        if (n.donde) n.arbol = condicion(n.donde, n.tabla, env);
        break;
      }
      case 'Usar': usos.archivos = true; break;
    }
    if (n.manejador) { usos.pantalla = true; ambitoFuncion(n.manejador, n.manejador.cuerpo, [], env, { evento: true }); }
  }
  function columnasDe(v, tabla) {
    if (v.k !== 'Ficha' || !tablas[tabla]) return;
    for (const [c] of v.pares) if (c !== 'id' && !tablas[tabla].includes(c)) sinColumna(c, tabla);
  }
  function sinColumna(c, tabla, n) { const s = parecida(c, tablas[tabla]); falla(`La tabla «${tabla}» no tiene la columna «${c}».`, s ? `¿Quisiste decir «${s}»?` : `Sus columnas son: ${tablas[tabla].join(', ')}.`, n); }

  /** Convierte lo que va después de «donde» en un árbol de datos que luego se vuelve SQL. */
  function condicion(e, tabla, env) {
    const tieneCampo = x => { let r = false; recorrer(x, y => { if (y.k === 'Nombre' && esCampo(y)) r = true; }); return r; };
    const esCampo = x => { const cols = tablas[tabla]; return x.nombre === 'id' || (cols ? cols.includes(x.nombre) : !buscar(env, x.nombre)); };
    const ir = x => {
      if (x.k === 'Nombre' && esCampo(x)) return { campo: x.nombre };
      if (x.k === 'Nombre' && !buscar(env, x.nombre) && tablas[tabla]) sinColumna(x.nombre, tabla, x);
      if (!tieneCampo(x)) { expr(x, env); return { valor: x }; }
      if (x.k === 'Binario') return { op: x.op, a: ir(x.a), b: ir(x.b) };
      if (x.k === 'Unario') return { op: x.op === '-' ? 'menos' : 'no', a: ir(x.a) };
      falla('Dentro de «donde» solo van comparaciones y operaciones simples.', 'Calcula antes el valor, guárdalo en una variable y compáralo.', x);
    };
    return ir(e);
  }

  function expr(e, env) {
    const a = env.ambito;
    if (ASINCRONAS.has(e.k)) a.asinc = true;
    switch (e.k) {
      case 'Nombre': return nombre(e, env);
      case 'Llamada': return llamada(e, env);
      case 'Anonima': linea = e.cuerpo[0]?.lin ?? linea; ambitoFuncion(e, e.cuerpo, e.params, env); return;
      case 'Nuevo': {
        const s = buscar(env, e.nombre);
        if (s?.clase !== 'molde') falla(`No existe un molde llamado «${e.nombre}».`, 'Defínelo antes: molde Mascota(nombre) … fin', e);
        s.usos++;
        if (e.args.length !== s.molde.params.length) falla(`El molde «${e.nombre}» necesita ${s.molde.params.length} ${s.molde.params.length === 1 ? "dato" : "datos"} y recibió ${e.args.length}.`, s.molde.params.join(', '), e);
        break;
      }
      case 'Mi': { let m = a; while (m && !m.metodo) m = m.padre; if (!m) falla('«mi» solo funciona dentro de las funciones de un molde.', '', e); break; }
      case 'Consulta':
        usos.datos = true; if (e.donde) e.arbol = condicion(e.donde, e.tabla, env); if (e.limite) expr(e.limite, env);
        if (e.orden && tablas[e.tabla] && e.orden !== 'id' && !tablas[e.tabla].includes(e.orden)) sinColumna(e.orden, e.tabla, e);
        return;
      case 'ConsultarIA': usos.ia = true; break;
    }
    hijos(e).e.forEach(x => expr(x, env));
  }
  function marcarInc(inc) {
    if (inc.p) usos.pantalla = true; if (inc.t) usos.tres = true; if (inc.c) usos.archivos = true;
    if (inc.cat === 'basico') usos.consola = true;
  }
  function nombre(e, env) {
    const s = buscar(env, e.nombre);
    if (s) { s.usos++; e.sim = s; return; }
    const inc = INCORPORADAS[normalizar(e.nombre)];
    if (inc) { e.inc = inc; marcarInc(inc); return; }
    const otra = parecida(e.nombre, [...visibles(env), ...Object.keys(INCORPORADAS), ...RESERVADAS]);
    falla(`No conozco «${e.nombre}».`, otra ? `¿Quisiste decir «${otra}»?` : `Si es una variable, créala antes: ${e.nombre} = 0. Si es un texto, ponlo entre comillas.`, e);
  }
  function llamada(e, env) {
    const a = env.ambito;
    if (e.fn.k === 'Nombre') {
      const s = buscar(env, e.fn.nombre), inc = INCORPORADAS[normalizar(e.fn.nombre)];
      if (inc && s?.clase !== 'funcion' && s?.clase !== 'param') {
        e.fn.inc = inc; marcarInc(inc);
        if (inc.a) a.asinc = true;
      } else {
        nombre(e.fn, env);
        if (s?.clase === 'funcion') {
          if (e.args.length !== s.fn.params.length) falla(`La función «${s.nombre}» necesita ${s.fn.params.length} ${s.fn.params.length === 1 ? "dato" : "datos"} y recibió ${e.args.length}.`, s.fn.params.length ? `Se usa así: ${s.nombre}(${s.fn.params.join(', ')})` : `Se usa así: ${s.nombre}()`, e.fn);
          a.llama.add(s.fn);
        } else a.asinc = true;
      }
    } else { expr(e.fn, env); a.asinc = true; }
    e.args.forEach(x => expr(x, env));
  }

  const raiz = ambitoFuncion(ast, ast.cuerpo, [], null);

  // ¿Qué funciones esperan? Si llama a una que espera, también espera.
  for (let cambio = true; cambio;) {
    cambio = false;
    for (const a of ambitos) if (!a.asinc && [...a.llama].some(f => f.ambito?.asinc)) { a.asinc = cambio = true; }
  }
  // Tipos simples: num, txt, log. Permiten generar código más limpio y rápido.
  const fijo = s => (s.tipoFijo !== undefined ? s.tipoFijo : usos.crudo.size || previos || s.libre || s.clase !== 'var' || !s.asignaciones.length ? null : undefined);
  simbolos.forEach(s => { s.tipo = fijo(s); });
  for (let v = 0; v < 6; v++) for (const s of simbolos) {
    if (fijo(s) !== undefined) continue;
    const ts = new Set(s.asignaciones.map(tipoDe)); ts.delete(undefined);
    s.tipo = ts.size === 0 ? undefined : ts.size === 1 ? [...ts][0] : null;
  }
  simbolos.forEach(s => { s.tipo ??= null; });

  for (const s of simbolos) if (!s.usos && !previos) {
    // Un elemento de pantalla o una figura 3D ya hizo su trabajo al crearse.
    if (s.clase === 'var' && !s.constante && !s.asignaciones.some(v => v?.fn?.inc?.p)) avisar(`Guardas un valor en «${s.nombre}», pero nunca lo usas.`, s.lin);
    if (s.clase === 'funcion') avisar(`La función «${s.nombre}» está definida, pero nadie la llama.`, s.lin);
  }
  recorrer(ast, n => { if (n.k === 'Si') n.ramas.forEach(r => { if (!r.cuerpo.length) avisar('Este «si» no hace nada: está vacío.', n.lin); }); });
  avisos.sort((x, y) => x.lin - y.lin);
  return { ast, avisos, usos, tablas, raiz, simbolos };
}

export function tipoDe(e) {
  switch (e.k) {
    case 'Numero': return 'num';
    case 'Texto': return 'txt';
    case 'Logico': return 'log';
    case 'Nombre': return e.sim ? e.sim.tipo : null;
    case 'Unario': return e.op === '-' ? 'num' : 'log';
    case 'Llamada': return e.fn.inc?.r ?? null;
    case 'Consulta': return e.tipo === 'contar' ? 'num' : null;
    case 'ConsultarIA': return 'txt';
    case 'Binario': {
      if (['-', '*', '/', '^', 'mod'].includes(e.op)) return 'num';
      if (e.op !== '+') return 'log';
      const a = tipoDe(e.a), b = tipoDe(e.b);
      if (a === 'txt' || b === 'txt') return 'txt';
      if (a === undefined || b === undefined) return undefined;
      return a === 'num' && b === 'num' ? 'num' : null;
    }
    default: return null;
  }
}
