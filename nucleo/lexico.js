// Paso 1 del viaje: el texto se corta en piezas (tokens).
import { ErrorEne, normalizar } from './palabras.js';

const LETRA = /[\p{L}_]/u, SIGUE = /[\p{L}\p{N}_]/u;
const OPS = ['==', '!=', '<=', '>=', '+', '-', '*', '/', '^', '%', '(', ')', '[', ']', '{', '}', ',', ':', '.', '=', '<', '>'];

/**
 * Cada pieza: { t: tipo, v: valor, n: normalizado, lin, col, i, f, esp }
 * tipos: num, txt, id, op, nl (fin de línea), com (comentario), crudo, eof
 */
export function cortar(fuente, { lineaBase = 1, columnaBase = 1 } = {}) {
  const piezas = [];
  let i = 0, lin = lineaBase, inicioLinea = -(columnaBase - 1), hondura = 0;
  const poner = (t, v, ini, extra = {}) => piezas.push({ t, v, lin, col: ini - inicioLinea + 1, i: ini, f: i, esp: ini === 0 || /\s/.test(fuente[ini - 1]), ...extra });
  const falla = (m, ini, pista) => { throw new ErrorEne(m, lin, ini - inicioLinea + 1, pista); };

  while (i < fuente.length) {
    const c = fuente[i], ini = i;
    if (c === '\n') {
      i++;
      if (!hondura) poner('nl', '\n', ini);
      lin++; inicioLinea = i;
      continue;
    }
    if (/\s/.test(c)) { i++; continue; }
    if (c === '#' || (c === '/' && fuente[i + 1] === '/')) {
      while (i < fuente.length && fuente[i] !== '\n') i++;
      if (!hondura) poner('com', fuente.slice(ini + (c === '#' ? 1 : 2), i).trim(), ini);
      continue;
    }
    if (c === '"' || c === '“' || c === '«') {
      const cierre = { '"': '"', '“': '”', '«': '»' }[c];
      const partes = []; let s = ''; i++;
      for (;;) {
        if (i >= fuente.length || fuente[i] === '\n') falla('Falta cerrar las comillas de este texto.', ini, `Agrega ${cierre} al final del texto.`);
        const d = fuente[i];
        if (d === cierre) { i++; break; }
        if (d === '\\') { const e = fuente[i + 1]; s += { n: '\n', t: '\t' }[e] ?? e; i += 2; continue; }
        if (d === '{') {
          const a = i + 1; let h = 1; i++;
          while (i < fuente.length && fuente[i] !== '\n' && h) { if (fuente[i] === '{') h++; if (fuente[i] === '}') h--; i++; }
          if (h) falla('Dentro del texto se abrió { y no se cerró.', a - 1, 'Escribe "Hola {nombre}". Si quieres la llave tal cual, usa \\{');
          if (s) partes.push({ s }); s = '';
          partes.push({ e: fuente.slice(a, i - 1), lin, col: a - inicioLinea + 1 });
          continue;
        }
        s += d; i++;
      }
      if (s || !partes.length) partes.push({ s });
      poner('txt', partes, ini);
      continue;
    }
    if (/[0-9]/.test(c)) {
      while (/[0-9]/.test(fuente[i] ?? '')) i++;
      if (fuente[i] === '.' && /[0-9]/.test(fuente[i + 1] ?? '')) { i++; while (/[0-9]/.test(fuente[i] ?? '')) i++; }
      if (LETRA.test(fuente[i] ?? '')) falla('Un nombre no puede empezar con un número.', ini, 'Prueba poniendo la letra primero: jugador1 en vez de 1jugador.');
      poner('num', Number(fuente.slice(ini, i)), ini);
      continue;
    }
    if (LETRA.test(c)) {
      while (i < fuente.length && SIGUE.test(fuente[i])) i++;
      const v = fuente.slice(ini, i);
      // Las palabras del lenguaje aceptan mayúscula inicial y olvidos de tilde. Y / O sueltas son variables.
      poner('id', v, ini, { n: v.length === 1 ? v : normalizar(v) });
      if (normalizar(v) === 'codigo') codigoCrudo();
      continue;
    }
    const op = OPS.find(o => fuente.startsWith(o, i));
    if (!op) falla(`No entiendo el símbolo «${c}».`, ini, c === "'" ? 'Los textos van entre comillas dobles: "hola".' : c === ';' ? 'En Eñe no hace falta el punto y coma.' : '');
    i += op.length;
    if ('([{'.includes(op)) hondura++;
    if (')]}'.includes(op)) hondura = Math.max(0, hondura - 1);
    poner('op', op, ini);
  }
  poner('nl', '\n', i); poner('eof', '', i);
  return piezas;

  // «codigo javascript … fin codigo»: lo de adentro no se corta, pasa tal cual.
  function codigoCrudo() {
    const m = /^[ \t]+(javascript|python)[ \t]*\r?\n/i.exec(fuente.slice(i));
    if (!m) return;
    const a = i + m[0].length, cierre = /^[ \t]*fin[ \t]+c[oó]digo[ \t]*$/im.exec(fuente.slice(a));
    if (!cierre) falla('Falta cerrar este bloque con «fin codigo».', i);
    const texto = fuente.slice(a, a + cierre.index).replace(/\r?\n$/, '');
    const previa = piezas.pop();
    poner('crudo', texto, previa.i, { lenguaje: m[1].toLowerCase() });
    const fin = a + cierre.index + cierre[0].length;
    for (; i < fin; i++) if (fuente[i] === '\n') { lin++; inicioLinea = i + 1; }
    piezas.at(-1).f = i;
  }
}
