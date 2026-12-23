import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { compilar } from '../nucleo/compilar.js';
import { recorrer } from '../nucleo/semantica.js';
import { empaquetar, MODULOS_PAGINA } from '../nucleo/empaquetar.js';
import { INCORPORADAS, CATEGORIAS } from '../nucleo/palabras.js';
import { RAIZ, leer, ejecutar, python, correrPython } from './ayuda.mjs';

globalThis.location = { search: '', href: 'http://x/' }; globalThis.localStorage = { getItem: () => null };
const { MISIONES, evaluar } = await import('../portal/misiones.js'), { piezas } = await import('../portal/piezas.js'), { idea } = await import('../portal/ideas.js');
const I = await import('../portal/idioma.js');

const indice = JSON.parse(leer('ejemplos', 'indice.json')), listados = indice.tipos.flatMap(t => t.ejemplos.map(e => e[0]));
test('todo ejemplo está en el índice y existe', () => assert.deepEqual(fs.readdirSync(`${RAIZ}/ejemplos`).filter(f => f.endsWith('.ene')).map(f => f.slice(0, -4)).sort(), [...listados].sort()));
for (const n of listados) test(`ejemplo ${n}: compila sin avisos`, () => { const p = compilar(leer('ejemplos', `${n}.ene`)); p.javascript(); p.explicacion(); assert.deepEqual(p.avisos, []); });
for (const n of ['analiza_notas', 'carrera_de_la_maquina', 'agenda']) test(`ejemplo ${n}: igual en Python`, { skip: !python && 'Python no está instalado' }, async () => {
  const f = leer('ejemplos', `${n}.ene`), js = await ejecutar(f), py = correrPython(compilar(f).python().completo); assert.equal(js.error, null); assert.equal(py.stdout.replace(/\r/g, '').trimEnd(), js.salida.join('\n').trimEnd());
});
for (const m of MISIONES) test(`misión ${m.id}: empieza sin errores y sin estar resuelta`, () => { const p = compilar(m.inicial); assert(evaluar(m, p, null, recorrer).some(c => !c.listo)); });
test('las ideas en español producen programas válidos', () => { for (const f of ['dos cubos rojos que giren', 'un gráfico con pan 5, leche 3', 'guardar libros con título, autor y páginas', 'repite 5 veces hola', 'la tabla del siete', 'una calculadora', 'cuenta regresiva de 5']) compilar(idea(f).codigo).javascript(); });
test('la versión en inglés está completa', () => {
  for (const k in INCORPORADAS) assert(I.ORDENES_EN[k], `falta la orden ${k}`); for (const k in CATEGORIAS) assert(I.CATEGORIAS_EN[k]); for (const t of indice.tipos) assert(I.TIPOS_EN[t.id]); for (const n of listados) assert(I.TIPOS_EN[n]);
  for (const m of MISIONES) assert.equal(I.MISIONES_EN[m.id][3].length, m.criterios.length); for (const c of piezas(true)) for (const p of c.piezas) assert(p.dice);
  const usadas = [...(leer('portal', 'app.js') + leer('portal', 'bloques.js')).matchAll(/(?<![\w.])(?:t|nota)\((?:[^()']*\? )?'([^']+)'(?: : '([^']+)')?/g)].flatMap(m => [m[1], m[2]]).filter(Boolean); assert(usadas.length > 40); for (const k of usadas) assert(I.EN[k], `falta traducir «${k}»`);
});
test('la página exportada es un solo archivo con JavaScript válido', async () => {
  const fuentes = Object.fromEntries(MODULOS_PAGINA.map(m => [m, leer('nucleo', `${m}.js`)])), h = empaquetar({ js: compilar('titulo "</script><b>"').javascript(), titulo: '<x>', fuentes });
  assert.equal(h.match(/<\/script>/g).length, 1); assert(!/(src|href)="/.test(h)); const js = /<script type="module">([\s\S]*)<\/script>/.exec(h)[1]; assert(!/^import \{/m.test(js)); new (Object.getPrototypeOf(async () => {}).constructor)(js);
});
