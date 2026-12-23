// Paso 4a del viaje: del árbol a JavaScript.
// Dos modos: «ejecutable» (con guardianes, errores en español y botón de detener)
// y «vista» (JavaScript limpio, para leer y aprender).
import { tipoDe } from './semantica.js';
import { ErrorEne } from './palabras.js';

const PROHIBIDAS = new Set(`abstract arguments await boolean break byte case catch char class const continue debugger default delete do double else enum eval export extends false final finally float for function goto if implements import in instanceof int interface let long native new null package private protected public return short static super switch synchronized this throw throws transient true try typeof var void volatile while with yield undefined NaN Infinity console Math JSON`.split(/\s+/));
const NATURAL = {
  longitud: a => `${a[0]}.length`, mayusculas: a => `${a[0]}.toUpperCase()`, minusculas: a => `${a[0]}.toLowerCase()`,
  raiz: a => `Math.sqrt(${a[0]})`, absoluto: a => `Math.abs(${a[0]})`, unir: a => `${a[0]}.join(${a[1] ?? '", "'})`,
  separar: a => `${a[0]}.split(${a[1] ?? '" "'})`, a_json: a => `JSON.stringify(${a[0]})`, de_json: a => `JSON.parse(${a[0]})`,
  redondear: a => (a[1] ? `Number(${a[0]}.toFixed(${a[1]}))` : `Math.round(${a[0]})`), preguntar: a => `prompt(${a[0]})`,
};

export function aJavaScript(prog, { depurar = false, vista = false, repl = false } = {}) {
  const S = [];
  let nivel = 0, bucles = [], ambito = prog.raiz, serie = 0;
  const L = t => S.push('  '.repeat(nivel) + t);
  const nom = s => (repl && s.global ? `$.g[${JSON.stringify(s.nombre)}]` : PROHIBIDAS.has(s.nombre) ? s.nombre + '_' : s.nombre);
  const espera = a => (depurar && !vista) || a.asinc;
  const Q = JSON.stringify;

  // ---------- expresiones ----------
  const par = e => (['Binario', 'Unario', 'Anonima'].includes(e.k) ? `(${x(e)})` : x(e));
  const cond = e => (vista || tipoDe(e) === 'log' ? x(e) : `$.cierto(${x(e)})`);
  const condPar = e => (vista || tipoDe(e) === 'log' ? par(e) : `$.cierto(${x(e)})`);
  const txt = e => (vista || tipoDe(e) === 'txt' ? par(e) : `$.txt(${x(e)})`);
  function x(e) {
    switch (e.k) {
      case 'Numero': return String(e.v);
      case 'Logico': return String(e.v);
      case 'Nada': return 'null';
      case 'Mi': return 'this';
      case 'Texto':
        if (e.partes.every(p => p.e === undefined)) return Q(e.partes.map(p => p.s).join(''));
        return '`' + e.partes.map(p => (p.e ? `\${${vista ? x(p.e) : txt(p.e)}}` : p.s.replace(/[`\\]|\$\{/g, '\\$&').replace(/\n/g, '\\n'))).join('') + '`';
      case 'Lista': return `[${e.items.map(x).join(', ')}]`;
      case 'Ficha': return e.pares.length ? `{ ${e.pares.map(([k, v]) => `${/^[\p{L}_][\p{L}\p{N}_]*$/u.test(k) && k !== '__proto__' ? k : `[${Q(k)}]`}: ${x(v)}`).join(', ')} }` : '{}';
      case 'Nombre': return e.sim ? nom(e.sim) : vista ? e.inc.nombre : `$.f.${e.inc.nombre}`;
      case 'Miembro': return vista ? `${par(e.obj)}.${e.prop}` : `$.prop(${x(e.obj)}, ${Q(e.prop)})`;
      case 'Indice': return vista ? `${par(e.obj)}[${e.i.k === 'Numero' ? e.i.v - 1 : e.i.k === 'Texto' ? x(e.i) : `${x(e.i)} - 1`}]` : `$.en(${x(e.obj)}, ${x(e.i)})`;
      case 'Unario': return e.op === '-' ? `-${tipoDe(e.a) === 'num' || vista ? par(e.a) : `$.num(${x(e.a)})`}` : `!${condPar(e.a)}`;
      case 'Binario': return binario(e);
      case 'Llamada': return llamada(e);
      case 'Nuevo': return `new ${e.nombre}(${e.args.map(x).join(', ')})`;
      case 'Anonima': return `${espera(e.ambito) ? 'async ' : ''}(${e.params.map(p => (PROHIBIDAS.has(p) ? p + '_' : p)).join(', ')}) => ${funcion(e)}`;
      case 'Consulta': {
        const o = [`tabla: ${Q(e.tabla)}`];
        if (e.arbol) o.push(`donde: ${arbol(e.arbol)}`);
        if (e.orden) o.push(`orden: ${Q(e.orden)}`);
        if (e.desc) o.push('desc: true');
        if (e.limite) o.push(`limite: ${x(e.limite)}`);
        const m = e.tipo === 'contar' ? 'contar' : e.uno ? 'buscarUno' : 'buscar';
        return `(await ${vista ? '' : '$.'}bd.${m}({ ${o.join(', ')} }))`;
      }
      case 'ConsultarIA': return `(await ${vista ? 'consultarIA' : '$.ia'}(${x(e.pregunta)}))`;
    }
    throw new ErrorEne(`No sé traducir «${e.k}».`);
  }
  const arbol = a => (a.campo !== undefined ? `{ campo: ${Q(a.campo)} }` : a.valor ? `{ valor: ${x(a.valor)} }` : `{ op: ${Q(a.op)}, a: ${arbol(a.a)}${a.b ? `, b: ${arbol(a.b)}` : ''} }`);
  function binario({ op, a, b }) {
    const ta = tipoDe(a), tb = tipoDe(b), nums = ta === 'num' && tb === 'num';
    if (op === 'y') return `${condPar(a)} && ${condPar(b)}`;
    if (op === 'o') return `${condPar(a)} || ${condPar(b)}`;
    if (op.endsWith('contiene')) return `${op[0] === 'n' ? '!' : ''}${vista ? `${par(a)}.includes(${x(b)})` : `$.contiene(${x(a)}, ${x(b)})`}`;
    if (op === '==' || op === '!=') return vista || (ta && tb) ? `${par(a)} ${op}= ${par(b)}` : `${op === '!=' ? '!' : ''}$.igual(${x(a)}, ${x(b)})`;
    if (vista) return `${par(a)} ${op === 'mod' ? '%' : op === '^' ? '**' : op} ${par(b)}`;
    if (['<', '>', '<=', '>='].includes(op)) return nums ? `${par(a)} ${op} ${par(b)}` : `$.compara(${x(a)}, ${Q(op)}, ${x(b)})`;
    if (op === '+' && (ta === 'txt' || tb === 'txt')) return `${txt(a)} + ${txt(b)}`;
    if (nums && '+-*'.includes(op)) return `${par(a)} ${op} ${par(b)}`;
    return `$.${{ '+': 'sumar', '-': 'restar', '*': 'por', '/': 'entre', '^': 'elevar', mod: 'mod' }[op]}(${x(a)}, ${x(b)})`;
  }
  function llamada(e) {
    const args = e.args.map(x), f = e.fn;
    if (f.inc) {
      const n = f.inc.nombre;
      if (vista) return NATURAL[n] && args.length ? NATURAL[n](args) : `${f.inc.a ? '(await ' : ''}${n}(${args.join(', ')})${f.inc.a ? ')' : ''}`;
      const c = `$.f.${n}(${args.join(', ')})`;
      return f.inc.a ? `(await ${c})` : c;
    }
    if (f.sim?.clase === 'funcion') { const c = `${nom(f.sim)}(${args.join(', ')})`; return espera(f.sim.fn.ambito) ? `(await ${c})` : c; }
    if (vista) return `(await ${x(f)}(${args.join(', ')}))`;
    if (f.k === 'Miembro') return `(await $.metodo(${x(f.obj)}, ${Q(f.prop)}, [${args.join(', ')}]))`;
    return `(await $.llamar(${x(f)}, [${args.join(', ')}], ${Q(f.nombre ?? 'esto')}))`;
  }
  const sinPar = s => (s.startsWith('(await ') && cierraAlFinal(s) ? s.slice(1, -1) : s);
  function cierraAlFinal(s) { let h = 0; for (let i = 0; i < s.length; i++) { if (s[i] === '(') h++; if (s[i] === ')' && !--h) return i === s.length - 1; } return false; }

  // ---------- funciones y variables ----------
  /** Devuelve «{ … }» con el cuerpo ya sangrado. */
  function funcion(n, cuerpo = n.cuerpo) {
    const antes = S.length, ant = ambito, b = bucles; ambito = n.ambito; bucles = n.k === 'Funcion' ? [] : bucles;
    nivel++; declarar(n.ambito, cuerpo); cuerpo.forEach(i); nivel--;
    ambito = ant; bucles = b;
    const lineas = S.splice(antes);
    return lineas.length ? `{\n${lineas.join('\n')}\n${'  '.repeat(nivel)}}` : '{ }';
  }
  /** Decide qué variables se declaran arriba y cuáles en su primera asignación. */
  function declarar(a, cuerpo) {
    const vars = [...a.sims.values()].filter(s => s.clase === 'var' && s.ambito === a);
    if (repl && a.global) { vars.forEach(s => { s.lista = true; }); return; }
    const directas = new Map();
    if (!depurar) cuerpo.forEach((n, k) => { if (n.k === 'Asignar' && n.destino.sim && !directas.has(n.destino.sim)) directas.set(n.destino.sim, k); });
    const arriba = [];
    for (const s of vars) {
      const k = directas.get(s);
      s.lista = !(k !== undefined && !cuerpo.slice(0, k).some(n => menciona(n, s)) && !menciona(cuerpo[k].valor, s));
      if (s.lista) arriba.push(nom(s));
    }
    if (arriba.length) L(`let ${arriba.join(', ')};`);
  }
  function menciona(n, s) { let r = false; const v = y => { if (y.sim === s) r = true; }; recorrerTodo(n, v); return r; }

  // ---------- instrucciones ----------
  function bloque(c) { nivel++; c.forEach(i); nivel--; }
  const respira = () => { if (!vista) L('  if ($.tic()) await $.respirar();'); };
  function foto() {
    const v = new Map();
    for (let a = ambito; a; a = a.padre) for (const s of a.sims.values()) if (['var', 'param'].includes(s.clase) && !s.libre && !v.has(s.nombre)) v.set(s.nombre, nom(s));
    bucles.forEach(b => v.set(b, PROHIBIDAS.has(b) ? b + '_' : b));
    return `() => ({ ${[...v].map(([k, j]) => `${Q(k)}: ${j}`).join(', ')} })`;
  }
  const asigna = (d, v) => {
    if (d.k === 'Nombre') {
      const s = d.sim, nueva = s.clase === 'var' && !s.lista;
      if (nueva) s.lista = true;
      return `${nueva ? (s.constante || (vista && s.asignaciones.length === 1) ? 'const ' : 'let ') : ''}${nom(s)} = ${v};`;
    }
    if (vista) return `${x(d)} = ${v};`;
    return d.k === 'Miembro' ? `$.poner(${x(d.obj)}, ${Q(d.prop)}, ${v});` : `$.ponerEn(${x(d.obj)}, ${x(d.i)}, ${v});`;
  };
  const evento = (obj, m) => L(`${vista ? '' : '$.'}evento(${obj}, ${Q(m.evento)}, async () => ${funcion(m)});`);

  function i(n) {
    if (n.k === 'Comentario') { if (vista) L(`// ${n.texto}`); return; }
    if (vista && n.blanco) S.push('');
    if (!vista && !['Funcion', 'Molde'].includes(n.k)) L(depurar ? `await $.paso(${n.lin}, ${foto()});` : `$.l = ${n.lin};`);
    switch (n.k) {
      case 'Mostrar': return L(vista ? `console.log(${n.args.map(x).join(', ')});` : `$.mostrar(${n.args.map(x).join(', ')});`);
      case 'Asignar': {
        L(asigna(n.destino, sinPar(x(n.valor))));
        if (n.manejador) evento(x(n.destino), n.manejador);
        return;
      }
      case 'Incrementar': {
        if (n.destino.k === 'Nombre' && (vista || (tipoDe(n.destino) === 'num' && tipoDe(n.valor) === 'num'))) return L(`${nom(n.destino.sim)} ${n.signo}= ${x(n.valor)};`);
        return L(asigna(n.destino, binario({ op: n.signo, a: n.destino, b: n.valor })));
      }
      case 'Expresion':
        if (n.manejador) return evento(x(n.expr), n.manejador);
        return L(repl && ambito.global && n.expr.k !== 'Llamada' ? `$.mostrar(${x(n.expr)});` : repl && ambito.global ? `$.eco(${x(n.expr)});` : `${sinPar(x(n.expr))};`);
      case 'Si':
        n.ramas.forEach((r, k) => { L(`${k ? '} else ' : ''}if (${cond(r.cond)}) {`); bloque(r.cuerpo); });
        if (n.sino) { L('} else {'); bloque(n.sino); }
        return L('}');
      case 'Repetir': { const v = `_v${++serie}`; L(`for (let ${v} = ${vista ? '0' : `$.veces(${x(n.veces)})`}; ${vista ? `${v} < ${x(n.veces)}; ${v}++` : `${v} > 0; ${v}--`}) {`); respira(); bloque(n.cuerpo); return L('}'); }
      case 'Mientras': L(`while (${cond(n.cond)}) {`); respira(); bloque(n.cuerpo); return L('}');
      case 'Para': {
        const v = PROHIBIDAS.has(n.var) ? n.var + '_' : n.var, fijo = !n.paso ? 1 : n.paso.k === 'Numero' ? n.paso.v : n.paso.k === 'Unario' && n.paso.op === '-' && n.paso.a.k === 'Numero' ? -n.paso.a.v : null;
        const num = e => (vista || tipoDe(e) === 'num' ? x(e) : `$.num(${x(e)})`);
        const h = n.hasta.k === 'Numero' ? String(n.hasta.v) : `_h${++serie}`, p = fijo ?? `_p${++serie}`;
        const pre = `let ${v} = ${num(n.desde)}${h[0] === '_' ? `, ${h} = ${num(n.hasta)}` : ''}${fijo === null ? `, ${p} = $.pasoCiclo(${x(n.paso)})` : ''}`;
        if (fijo === 0) throw new ErrorEne('El paso no puede ser 0: el ciclo nunca avanzaría.', n.lin);
        L(`for (${pre}; ${fijo === null ? `${p} > 0 ? ${v} <= ${h} : ${v} >= ${h}` : `${v} ${fijo > 0 ? '<=' : '>='} ${h}`}; ${fijo === 1 ? `${v}++` : fijo === -1 ? `${v}--` : `${v} += ${p}`}) {`);
        respira(); bucles = [...bucles, n.var]; bloque(n.cuerpo); bucles = bucles.slice(0, -1); return L('}');
      }
      case 'ParaCada': {
        const v = PROHIBIDAS.has(n.var) ? n.var + '_' : n.var;
        L(`for (${vista ? 'const' : 'let'} ${v} of ${vista ? x(n.lista) : `$.recorrer(${x(n.lista)})`}) {`); respira(); bucles = [...bucles, n.var]; bloque(n.cuerpo); bucles = bucles.slice(0, -1); return L('}');
      }
      case 'Cada': return L(`${vista ? '' : '$.'}${n.unidad === 'cuadro' ? 'cadaCuadro(' : `cada(${x(n.valor)}, `}async () => ${funcion(n)});`);
      case 'Funcion': {
        const f = `${espera(n.ambito) ? 'async ' : ''}function ${PROHIBIDAS.has(n.nombre) ? n.nombre + '_' : n.nombre}(${n.params.map(p => (PROHIBIDAS.has(p) ? p + '_' : p)).join(', ')}) ${funcion(n)}`;
        return L(repl && ambito.global ? `${nom(n.sim)} = ${f};` : f);
      }
      case 'Molde': {
        const ps = n.params.map(p => (PROHIBIDAS.has(p) ? p + '_' : p));
        L(`${repl && ambito.global ? `${nom(n.sim)} = ` : ''}class ${n.nombre} {`); nivel++;
        L(`constructor(${ps.join(', ')}) { ${n.params.map((p, k) => `this.${p} = ${ps[k]};`).join(' ')} }`);
        for (const m of n.metodos) if (m.k === 'Funcion') L(`async ${m.nombre}(${m.params.map(p => (PROHIBIDAS.has(p) ? p + '_' : p)).join(', ')}) ${funcion(m)}`);
        nivel--; return L('}');
      }
      case 'Devolver': return L(n.valor ? `return ${sinPar(x(n.valor))};` : 'return null;');
      case 'Romper': return L('break;');
      case 'Continuar': return L('continue;');
      case 'Intentar': {
        const v = n.error ? (PROHIBIDAS.has(n.error) ? n.error + '_' : n.error) : `_e${++serie}`;
        L('try {'); bloque(n.cuerpo); L(`} catch (${v}) {`);
        if (!vista) L(`  ${v} = $.problema(${v});`);
        if (n.error) bucles = [...bucles, n.error]; bloque(n.falla); if (n.error) bucles = bucles.slice(0, -1); return L('}');
      }
      case 'Evento': return evento(x(n.objetivo), { ...n, evento: n.evento });
      case 'Contenedor':
        L(`${n.nombre ? `${n.sim.lista ? '' : 'let '}${nom(n.sim)} = ` : ''}${vista ? '' : '$.'}abrir(${Q(n.clase)});`); if (n.nombre) n.sim.lista = true;
        L('try {'); bloque(n.cuerpo); return L(`} finally { ${vista ? '' : '$.'}cerrar(); }`);
      case 'Dentro': L(`${vista ? '' : '$.'}entrar(${x(n.objetivo)});`); L('try {'); bloque(n.cuerpo); return L(`} finally { ${vista ? '' : '$.'}cerrar(); }`);
      case 'Agregar': return L(vista ? `${x(n.lista)}.push(${x(n.valor)});` : `$.agregar(${x(n.lista)}, ${x(n.valor)});`);
      case 'Quitar': return L(`${vista ? '' : '$.'}quitar(${x(n.lista)}, ${x(n.valor)});`);
      case 'Cambiar': return L(vista ? `${x(n.destino)}.textContent = ${x(n.valor)};` : `$.cambiar(${x(n.destino)}, ${x(n.valor)});`);
      case 'Conectar': return L(`await ${vista ? '' : '$.'}bd.conectar(${x(n.ruta)});`);
      case 'CrearTabla': return L(`await ${vista ? '' : '$.'}bd.crearTabla(${Q(n.nombre)}, ${Q(n.columnas)});`);
      case 'GuardarEn': return L(`await ${vista ? '' : '$.'}bd.insertar(${Q(n.tabla)}, ${x(n.valor)});`);
      case 'Actualizar': return L(`await ${vista ? '' : '$.'}bd.actualizar(${Q(n.tabla)}, ${arbol(n.arbol)}, ${x(n.valor)});`);
      case 'BorrarDe': return L(`await ${vista ? '' : '$.'}bd.borrar(${Q(n.tabla)}, ${arbol(n.arbol)});`);
      case 'Crudo':
        if (n.lenguaje === 'python') return L(`await ${vista ? '' : '$.'}python(${Q(n.texto)});`);
        // «mostrar» también existe adentro; el segundo bloque deja que el trozo declare lo que quiera.
        L(`{ const mostrar = ${vista ? 'console.log' : '$.mostrar'}; {`); n.texto.split('\n').forEach(l => S.push(l)); return L('} }');
      case 'Usar':
        if (n.lenguaje === 'ene') throw new ErrorEne('«usar» con otro archivo .ene solo funciona desde la consola.', n.lin, 1, `Ejecuta: ene ejecutar tu_programa.ene`);
        return L(`const ${n.alias} = await ${vista ? 'import' : '$.importar'}(${Q(n.ruta)});`);
    }
    throw new ErrorEne(`No sé traducir «${n.k}».`, n.lin);
  }

  declarar(prog.raiz, prog.ast.cuerpo);
  prog.ast.cuerpo.forEach(i);
  return S.join('\n').replace(/^\n+/, '');
}

/** Recorre también destinos y cuerpos anidados, incluidas las funciones. */
function recorrerTodo(n, f) {
  if (!n || typeof n !== 'object') return;
  if (Array.isArray(n)) { n.forEach(y => recorrerTodo(y, f)); return; }
  if (n.k) f(n);
  for (const c in n) if (!['sim', 'inc', 'ambito', 'fn_'].includes(c) && typeof n[c] === 'object') recorrerTodo(n[c], f);
}
