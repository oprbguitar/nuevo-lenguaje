// Escribe documentacion/ordenes.md a partir del propio lenguaje, para que nunca se desactualice.
import fs from 'node:fs';
import { INCORPORADAS, CATEGORIAS } from '../nucleo/palabras.js';

const s = ['# Todas las órdenes incorporadas', '', 'Esta lista se genera desde `nucleo/palabras.js` con `node herramientas/referencia.mjs`. En la consola, `ene ayuda redondear` muestra la ayuda de una orden.', ''];
for (const c in CATEGORIAS) {
  const o = Object.values(INCORPORADAS).filter(v => v.cat === c); if (!o.length) continue;
  s.push(`## ${CATEGORIAS[c].nombre ?? CATEGORIAS[c]}`, '', '| Orden | Qué hace | También en Python |', '|---|---|---|');
  for (const v of o) s.push(`| \`${v.nombre}${v.firma ? ` ${v.firma}` : ''}\` | ${v.desc} | ${v.py ? 'sí' : 'no'} |`); s.push('');
}
fs.writeFileSync(new URL('../documentacion/ordenes.md', import.meta.url), s.join('\n'));
