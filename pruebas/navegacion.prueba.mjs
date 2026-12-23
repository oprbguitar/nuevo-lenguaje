import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { RAIZ, leer } from './ayuda.mjs';

globalThis.location ??= { search: '' };
const { SECCIONES, GRUPOS, TEMAS } = await import('../portal/navegacion.js');
const html = leer('portal', 'index.html'), css = leer('portal', 'estilos.css'), guia = leer('portal', 'guia.js');

test('cada sección tiene vista, grupo, ayuda completa en dos idiomas y un tema real de la documentación', () => {
  for (const s of SECCIONES) {
    assert(html.includes(`id="vista-${s.ruta}"`), s.ruta); assert(GRUPOS.some(g => g.id === s.grupo), s.ruta); assert(guia.includes(`['${s.doc}', L(`), s.doc);
    assert.equal(s.nombre.length, 2); assert.equal(s.que.length, 2); assert.equal(s.pasos[0].length, s.pasos[1].length, s.ruta); assert(s.pasos[0].length >= 3);
  }
  for (const g of GRUPOS) assert(SECCIONES.filter(s => s.grupo === g.id).length <= 7);
});
test('cada tema existe en los estilos y se acepta antes del primer pintado', () => { const a = leer('portal', 'antes.js'); for (const [t] of TEMAS) { assert(css.includes(`[data-tema=${t}]{`), t); assert(a.includes(`'${t}'`), t); } });

const arrancar = ({ guardado = {}, ancho = 1600, pide = [], bloqueado = false }) => {
  const dataset = {}; vm.runInNewContext(leer('portal', 'antes.js'), { innerWidth: ancho, document: { documentElement: { dataset } }, matchMedia: q => ({ matches: pide.some(p => q.includes(p)) }), localStorage: { getItem: k => { if (bloqueado) throw new Error('bloqueado'); return guardado[k] ?? null; } } }); return { ...dataset };
};
test('tema y menú iniciales: preferencia, contraste del sistema y valores por defecto', () => {
  assert.deepEqual(arrancar({}), { tema: 'claro', menu: 'completo' }); assert.deepEqual(arrancar({ ancho: 1280 }), { tema: 'claro', menu: 'compacto' });
  assert.deepEqual(arrancar({ guardado: { 'ene:tema': '"oscuro"', 'ene:menu': '"completo"' }, ancho: 1000 }), { tema: 'oscuro', menu: 'completo' });
  assert.equal(arrancar({ pide: ['prefers-contrast'] }).tema, 'contraste-claro'); assert.equal(arrancar({ pide: ['prefers-contrast', 'dark'] }).tema, 'contraste-oscuro');
  assert.equal(arrancar({ guardado: { 'ene:tema': '"inventado"' } }).tema, 'claro'); assert.deepEqual(arrancar({ bloqueado: true }), { tema: 'claro', menu: 'completo' });
});
test('los enlaces locales de la documentación existen', () => {
  for (const f of ['README.md', 'AGENTS.md', 'DESIGN.md', ...fs.readdirSync(path.join(RAIZ, 'documentacion')).filter(x => x.endsWith('.md')).map(x => `documentacion/${x}`), ...fs.readdirSync(path.join(RAIZ, 'documentacion', 'decisiones')).map(x => `documentacion/decisiones/${x}`)])
    for (const [, u] of leer(f).matchAll(/\]\(([^)#\s]+)[^)]*\)/g)) if (!/^https?:/.test(u)) assert(fs.existsSync(path.resolve(RAIZ, path.dirname(f), decodeURI(u))), `${f}: ${u}`);
});
