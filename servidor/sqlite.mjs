// Motor SQLite, incluido en Node. Recibe las mismas operaciones que el motor en memoria.
import { ErrorEne } from '../nucleo/palabras.js';
import { aSQL } from '../nucleo/datos.js';

const avisar = process.emitWarning; // Node marca node:sqlite como experimental; ese aviso no le sirve a quien aprende.
process.emitWarning = (m, ...r) => { if (!String(m).includes('SQLite')) avisar.call(process, m, ...r); };
const { DatabaseSync } = await import('node:sqlite');

export class MotorSQLite {
  constructor(ruta) { this.db = new DatabaseSync(ruta); this.tipos = new Map(); }
  async ejecutar(o) {
    try {
      const { sql, params } = aSQL(o), s = this.db.prepare(sql);
      if (o.tipo === 'buscar') return s.all(...params).map(f => this.ficha(o.tabla, f));
      if (o.tipo === 'contar') return Number(s.get(...params).total);
      const r = s.run(...params);
      if (o.tipo === 'insertar') return { id: Number(r.lastInsertRowid), ...o.valor };
      return Number(r.changes);
    } catch (e) {
      if (e instanceof ErrorEne) throw e;
      const m = String(e.message); let x;
      if ((x = /no such table: (\S+)/.exec(m))) throw new ErrorEne(`No existe la tabla «${x[1]}».`, 0, 0, `Créala antes: crear tabla ${x[1]} con nombre texto`);
      if ((x = /(?:no such column: |has no column named )(\S+)/.exec(m))) throw new ErrorEne(`La tabla «${o.tabla}» no tiene la columna «${x[1].replace(/"/g, '')}».`);
      if (/UNIQUE/.test(m)) throw new ErrorEne('Ya existe una fila con ese id.');
      throw new ErrorEne(`La base de datos no pudo completar la orden: ${m}`);
    }
  }
  ficha(tabla, f) {
    if (!this.tipos.has(tabla)) this.tipos.set(tabla, new Map(this.db.prepare(`PRAGMA table_info("${tabla}")`).all().map(c => [c.name, c.type])));
    const t = this.tipos.get(tabla);
    return Object.fromEntries(Object.entries(f).map(([k, v]) => [k, v !== null && t.get(k) === 'BOOLEAN' ? Boolean(v) : v]));
  }
  cerrar() { this.db.close(); }
}
