import test from 'node:test';
import assert from 'node:assert/strict';
import { MotorMemoria } from '../nucleo/datos.js';
import { MotorSQLite } from '../servidor/sqlite.mjs';
import { ejecutar } from './ayuda.mjs';

const P = `crear tabla libros con nombre texto, paginas numero, leido logico
guardar en libros {nombre: "Paco Yunque", paginas: 40, leido: verdadero}
guardar en libros {nombre: "Los ríos profundos", paginas: 250, leido: falso}
guardar en libros {nombre: "O'Higgins", paginas: 90, leido: falso}
para cada l en buscar en libros donde paginas > 50 y leido es falso ordenar por paginas descendente
  mostrar l.id, l.nombre, l.leido
fin
actualizar libros donde nombre contiene "ríos" con {paginas: 251}
borrar de libros donde id es 1
uno = buscar uno en libros donde paginas es 251
mostrar uno.nombre, contar en libros
dañino = "x' OR '1'='1"
mostrar contar en libros donde nombre es dañino`;
const ESPERADO = ['2 Los ríos profundos falso', "3 O'Higgins falso", 'Los ríos profundos 2', '0'];
for (const [n, m] of [['memoria', () => new MotorMemoria()], ['SQLite', () => new MotorSQLite(':memory:')]]) test(`base de datos en ${n}`, async () => { const r = await ejecutar(P, { motor: m() }); assert.equal(r.error, null, r.error?.completo?.()); assert.deepEqual(r.salida, ESPERADO); assert(r.sql.some(s => /^SELECT/.test(s))); });
test('la memoria guardada se puede reabrir', async () => { let g; await ejecutar('crear tabla t con a numero\nguardar en t {a: 5}', { motor: new MotorMemoria({ guardar: t => { g = JSON.stringify(t); } }) }); const r = await ejecutar('crear tabla t con a numero\nmostrar contar en t', { motor: new MotorMemoria({ inicial: JSON.parse(g) }) }); assert.deepEqual(r.salida, ['1']); });
