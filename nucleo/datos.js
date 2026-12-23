// Bases de datos en español. Una sola forma de hablar, varios motores detrás.
// Cada operación es un objeto simple; así puede viajar entre ventanas, procesos o servidores.
import { ErrorEne } from './palabras.js';

const NOMBRE = /^[\p{L}_][\p{L}\p{N}_]*$/u;
const q = n => { if (!NOMBRE.test(n)) throw new ErrorEne(`«${n}» no sirve como nombre de tabla o columna.`); return `"${n}"`; };
export const TIPOS_SQL = { texto: 'TEXT', numero: 'REAL', logico: 'BOOLEAN' };

/** Árbol de condición → SQL con parámetros. */
export function condicionSQL(a, params) {
  if (a.campo !== undefined) return q(a.campo);
  if ('valor' in a) { params.push(typeof a.valor === 'boolean' ? Number(a.valor) : a.valor); return '?'; }
  if (a.op === 'no') return `NOT (${condicionSQL(a.a, params)})`;
  if (a.op === 'menos') return `-(${condicionSQL(a.a, params)})`;
  const op = { '==': 'IS', '!=': 'IS NOT', y: 'AND', o: 'OR', mod: '%', '<': '<', '>': '>', '<=': '<=', '>=': '>=', '+': '+', '-': '-', '*': '*', '/': '/' }[a.op];
  const x = condicionSQL(a.a, params), y = condicionSQL(a.b, params);
  if (a.op === 'contiene') return `instr(${x}, ${y}) > 0`;
  if (a.op === 'no contiene') return `instr(${x}, ${y}) = 0`;
  if (!op) throw new ErrorEne(`La operación «${a.op}» no se puede usar dentro de «donde».`);
  return `(${x} ${op} ${y})`;
}

/** Operación → { sql, params }. La usan el motor SQLite y el panel «así se dice en SQL». */
export function aSQL(o) {
  const p = [], T = q(o.tabla), donde = o.donde ? ` WHERE ${condicionSQL(o.donde, p)}` : '';
  const val = v => { p.push(typeof v === 'boolean' ? Number(v) : v !== null && typeof v === 'object' ? JSON.stringify(v) : v ?? null); return '?'; };
  switch (o.tipo) {
    case 'crear': return { sql: `CREATE TABLE IF NOT EXISTS ${T} ("id" INTEGER PRIMARY KEY, ${o.columnas.map(([c, t]) => `${q(c)} ${TIPOS_SQL[t]}`).join(', ')})`, params: [] };
    case 'insertar': { const c = Object.keys(o.valor); return { sql: c.length ? `INSERT INTO ${T} (${c.map(q).join(', ')}) VALUES (${c.map(k => val(o.valor[k])).join(', ')})` : `INSERT INTO ${T} DEFAULT VALUES`, params: p }; }
    case 'buscar': return { sql: `SELECT * FROM ${T}${donde}${o.orden ? ` ORDER BY ${q(o.orden)} COLLATE NOCASE${o.desc ? ' DESC' : ''}` : ''}${o.limite != null ? ` LIMIT ${val(o.limite)}` : ''}`, params: p };
    case 'contar': return { sql: `SELECT COUNT(*) AS total FROM ${T}${donde}`, params: p };
    case 'actualizar': { const pd = [...p]; p.length = 0; const s = Object.keys(o.valor).map(k => `${q(k)} = ${val(o.valor[k])}`).join(', '); p.push(...pd); return { sql: `UPDATE ${T} SET ${s}${donde}`, params: p }; }
    case 'borrar': return { sql: `DELETE FROM ${T}${donde}`, params: p };
  }
}
/** El mismo SQL con los valores a la vista, solo para leerlo. Nunca se ejecuta. */
export function sqlLegible(o) {
  const { sql, params } = aSQL(o); let i = 0;
  return sql.replace(/\?/g, () => { const v = params[i++]; return v === null ? 'NULL' : typeof v === 'string' ? `'${v.replace(/'/g, "''")}'` : String(v); })
    .replace(/ COLLATE NOCASE/g, '').replace(/ IS (?=[\d'])/g, ' = ').replace(/ IS NOT (?=[\d'])/g, ' <> ').replace(/"/g, '');
}

function evaluar(a, f) {
  if (a.campo !== undefined) return f[a.campo] ?? null;
  if ('valor' in a) return a.valor;
  const x = evaluar(a.a, f);
  if (a.op === 'no') return !x;
  if (a.op === 'menos') return -x;
  if (a.op === 'y') return Boolean(x) && Boolean(evaluar(a.b, f));
  if (a.op === 'o') return Boolean(x) || Boolean(evaluar(a.b, f));
  const y = evaluar(a.b, f), n = x === null || y === null;
  switch (a.op) {
    case '==': return x === y; case '!=': return x !== y;
    case '<': return !n && x < y; case '>': return !n && x > y; case '<=': return !n && x <= y; case '>=': return !n && x >= y;
    case 'contiene': return !n && String(x).includes(String(y)); case 'no contiene': return !n && !String(x).includes(String(y));
    case '+': return x + y; case '-': return x - y; case '*': return x * y; case '/': return x / y; case 'mod': return x % y;
  }
}

/** Motor propio, en memoria. Con `guardar` persiste donde el anfitrión quiera (navegador, archivo JSON…). */
export class MotorMemoria {
  constructor({ inicial = null, guardar = null } = {}) { this.t = inicial ?? {}; this.guardar = guardar; }
  async ejecutar(o) {
    if (o.tipo === 'crear') {
      if (!Object.hasOwn(this.t, o.tabla)) this.t[o.tabla] = { columnas: o.columnas, sig: 1, filas: [] };
      return this.listo(null);
    }
    const t = Object.hasOwn(this.t, o.tabla) ? this.t[o.tabla] : null;
    if (!t) throw new ErrorEne(`No existe la tabla «${o.tabla}».`, 0, 0, `Créala antes: crear tabla ${o.tabla} con nombre texto`);
    const cumple = f => !o.donde || evaluar(o.donde, f);
    if (o.valor) for (const k of Object.keys(o.valor)) if (k !== 'id' && !t.columnas.some(c => c[0] === k)) throw new ErrorEne(`La tabla «${o.tabla}» no tiene la columna «${k}».`, 0, 0, `Sus columnas son: ${t.columnas.map(c => c[0]).join(', ')}.`);
    switch (o.tipo) {
      case 'insertar': {
        const f = { id: o.valor.id ?? t.sig }; t.columnas.forEach(([c]) => { f[c] = o.valor[c] ?? null; });
        if (t.filas.some(x => x.id === f.id)) throw new ErrorEne(`Ya existe una fila con id ${f.id} en «${o.tabla}».`);
        t.sig = Math.max(t.sig, f.id + 1); t.filas.push(structuredClone(f)); return this.listo(f);
      }
      case 'buscar': {
        let r = t.filas.filter(cumple);
        if (o.orden) { r = [...r].sort((a, b) => { const x = a[o.orden], y = b[o.orden]; return x === y ? 0 : x === null ? -1 : y === null ? 1 : typeof x === 'string' ? x.localeCompare(String(y), 'es') : x < y ? -1 : 1; }); if (o.desc) r.reverse(); }
        return structuredClone(o.limite != null ? r.slice(0, o.limite) : r);
      }
      case 'contar': return t.filas.filter(cumple).length;
      case 'actualizar': { const r = t.filas.filter(cumple); r.forEach(f => Object.assign(f, structuredClone(o.valor))); return this.listo(r.length); }
      case 'borrar': { const n = t.filas.length; t.filas = t.filas.filter(f => !cumple(f)); return this.listo(n - t.filas.length); }
    }
  }
  listo(r) { this.guardar?.(this.t); return r; }
}

/** Lo que ve el programa: $.bd */
export function crearBd({ abrirMotor, alEjecutar }) {
  let motor = null;
  const hacer = async o => { motor ??= await abrirMotor(null); alEjecutar?.(sqlLegible(o)); return motor.ejecutar(o); };
  const plano = v => { if (!v || typeof v !== 'object' || Array.isArray(v)) throw new ErrorEne('En una tabla se guardan fichas.', 0, 0, 'Por ejemplo: guardar en productos {nombre: "Pan", precio: 2}'); return { ...v }; };
  return {
    conectar: async ruta => { motor = await abrirMotor(String(ruta)); },
    crearTabla: (tabla, columnas) => hacer({ tipo: 'crear', tabla, columnas }),
    insertar: (tabla, valor) => hacer({ tipo: 'insertar', tabla, valor: plano(valor) }),
    actualizar: (tabla, donde, valor) => hacer({ tipo: 'actualizar', tabla, donde, valor: plano(valor) }),
    borrar: (tabla, donde) => hacer({ tipo: 'borrar', tabla, donde }),
    buscar: o => hacer({ tipo: 'buscar', ...o }),
    buscarUno: async o => (await hacer({ tipo: 'buscar', ...o, limite: 1 }))[0] ?? null,
    contar: o => hacer({ tipo: 'contar', ...o }),
  };
}
