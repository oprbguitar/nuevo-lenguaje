// Editor de código propio: resaltado, números de línea, sugerencias y cierre automático de bloques.
import { RESERVADAS, INCORPORADAS, normalizar } from '../nucleo/palabras.js';

const ESPECIALES = new Set('veces paso donde al panel fila columna dentro sumar restar agregar quitar cambiar guardar buscar actualizar borrar contar consultar conectar usar codigo tabla base ordenar limite falla segundos cuadro pulsar cambiar escribir presionar tecla con descendente'.split(' '));
const esc = s => s.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]);
/** Pinta código Eñe. Tolera código a medio escribir. */
export function pintar(t) {
  return t.replace(/(#.*|\/\/.*)|("(?:\\.|[^"\\\n])*"?)|(\d+(?:\.\d+)?)|([\p{L}_][\p{L}\p{N}_]*)|([^\p{L}\p{N}_"#/]+|\/)/gu, (m, com, txt, num, pal) => {
    if (com) return `<span class="t-com">${esc(com)}</span>`;
    if (txt) return `<span class="t-txt">${esc(txt).replace(/\{[^{}]*\}/g, v => `</span><span class="t-var">${v}</span><span class="t-txt">`)}</span>`;
    if (num) return `<span class="t-num">${num}</span>`;
    if (pal) { const n = pal.length === 1 ? pal : normalizar(pal); return RESERVADAS.has(n) || ESPECIALES.has(n) ? `<span class="t-pal">${pal}</span>` : INCORPORADAS[n] ? `<span class="t-inc">${pal}</span>` : esc(pal); }
    return esc(m);
  });
}
const FORMAS = { si: 'si condición … fin', repetir: 'repetir 3 veces … fin', para: 'para i desde 1 hasta 10 … fin', mientras: 'mientras condición … fin', funcion: 'funcion nombre(dato) … fin', mostrar: 'mostrar "texto"', devolver: 'devolver valor', guardar: 'guardar en tabla {…}', buscar: 'buscar en tabla donde …', agregar: 'agregar valor a lista', cambiar: 'cambiar elemento a valor', intentar: 'intentar … si falla con problema … fin' };

export class Editor {
  constructor({ area, pintado, numeros, franja, sugerencias, caja, alCambiar }) {
    Object.assign(this, { area, pintado, numeros, franja, lista: sugerencias, caja, alCambiar }); this.marcas = {};
    area.addEventListener('input', () => { this.pintar(); this.sugerir(); alCambiar(area.value); });
    area.addEventListener('keydown', e => this.tecla(e));
    area.addEventListener('blur', () => setTimeout(() => { this.lista.hidden = true; }, 150)); area.addEventListener('click', () => { this.lista.hidden = true; });
    this.lista.addEventListener('mousedown', e => { const b = e.target.closest('button'); if (b) { e.preventDefault(); this.aceptar(b.dataset.v); } });
  }
  get valor() { return this.area.value; }
  poner(t) { this.area.value = t; this.marcar(); this.pintar(); }
  pintar() { this.pintado.innerHTML = pintar(this.area.value) + '\n '; this.numerar(); }
  numerar() { const n = this.area.value.split('\n').length; this.numeros.innerHTML = Array.from({ length: n }, (_, i) => `<b class="${this.marcas.linea === i + 1 ? this.marcas.clase : ''}">${i + 1}</b>`).join(''); }
  /** Marca una línea como paso actual o como error. */
  marcar(linea, clase, seguir) {
    this.marcas = linea ? { linea, clase } : {}; this.franja.hidden = !linea; this.numerar(); if (!linea) return;
    this.franja.className = `franja ${clase}`; this.franja.style.top = `${12 + (linea - 1) * 22}px`;
    if (seguir) { const y = (linea - 1) * 22; if (y < this.caja.scrollTop || y > this.caja.scrollTop + this.caja.clientHeight - 60) this.caja.scrollTop = Math.max(0, y - this.caja.clientHeight / 3); }
  }
  irA(linea) { const l = this.area.value.split('\n'); const a = l.slice(0, linea - 1).join('\n').length + (linea > 1 ? 1 : 0); this.area.focus(); this.area.setSelectionRange(a, a + (l[linea - 1]?.length ?? 0)); this.caja.scrollTop = Math.max(0, (linea - 4) * 22); }
  /** Escribe conservando «deshacer». */
  escribir(t) { this.area.focus(); if (!document.execCommand('insertText', false, t)) { this.area.setRangeText(t, this.area.selectionStart, this.area.selectionEnd, 'end'); this.area.dispatchEvent(new Event('input')); } }
  insertar(trozo) {
    const a = this.area, v = a.value, p = a.selectionEnd, ini = v.lastIndexOf('\n', p - 1) + 1; let fin = v.indexOf('\n', p); if (fin < 0) fin = v.length;
    const linea = v.slice(ini, fin), sangria = /^\s*/.exec(linea)[0], t = trozo.split('\n').map(l => sangria + l).join('\n');
    a.focus(); if (linea.trim()) { a.setSelectionRange(fin, fin); this.escribir('\n' + t); } else { a.setSelectionRange(ini, fin); this.escribir(t); }
    this.lista.hidden = true;
  }
  tecla(e) {
    const a = this.area, v = a.value, p = a.selectionStart;
    if (e.key === 'Escape' && !this.lista.hidden) { this.lista.hidden = true; e.preventDefault(); e.stopPropagation(); return; }
    if (e.key === 'Escape') { this.salir = true; return; }
    if (e.key === 'Tab' && !this.salir) {
      e.preventDefault(); if (!this.lista.hidden) return this.aceptar(this.lista.querySelector('button').dataset.v);
      if (e.shiftKey) { const i = v.lastIndexOf('\n', p - 1) + 1, k = /^ {1,2}/.exec(v.slice(i))?.[0].length ?? 0; if (k) { a.setSelectionRange(i, i + k); this.escribir(''); } } else this.escribir('  ');
    } else if (e.key === 'Enter' && !e.ctrlKey && !e.metaKey) {
      e.preventDefault(); const l = v.slice(v.lastIndexOf('\n', p - 1) + 1, p), s = /^\s*/.exec(l)[0];
      const abre = /^\s*(si|repetir|para|mientras|funcion|función|molde|intentar|cada|panel|fila|columna|dentro)\b(?!.*\bfin\s*$)/i.test(l) || /\bal (pulsar|cambiar|escribir|presionar)\b/i.test(l), medio = /^\s*sino\b/i.test(l) || /^\s*si falla\b/i.test(l);
      if (abre && !medio && this.faltaFin(v)) { this.escribir(`\n${s}  \n${s}fin`); const q = a.selectionStart - s.length - 4; a.setSelectionRange(q, q); } else this.escribir('\n' + s + (abre || medio ? '  ' : ''));
      this.lista.hidden = true;
    } else if (e.key !== 'Shift') this.salir = false;
  }
  faltaFin(v) {
    let h = 0; for (const l of v.replace(/"(?:\\.|[^"\\\n])*"|#.*/g, '').split('\n')) { if (/^\s*(si (?!falla)|repetir|para|mientras|funci[oó]n|molde|intentar|cada|panel|fila|columna|dentro)\b/i.test(l + ' ') || /\bal (pulsar|cambiar|escribir|presionar)\b/i.test(l)) h++; h -= (l.match(/(^|\s)fin(?=\s|$|\))/gi) ?? []).length; }
    return h > 0;
  }
  sugerir() {
    const a = this.area, antes = a.value.slice(0, a.selectionStart), linea = antes.slice(antes.lastIndexOf('\n') + 1), m = /(?:^|[^\p{L}\p{N}_.])([\p{L}_][\p{L}\p{N}_]+)$/u.exec(linea);
    this.lista.hidden = true; if (!m || /#/.test(linea) || (linea.match(/"/g) ?? []).length % 2) return;
    const w = normalizar(m[1]), vars = new Set(a.value.match(/[\p{L}_][\p{L}\p{N}_]{2,}(?=\s*=[^=])/gu) ?? []), r = [];
    for (const v of vars) if (v !== m[1] && normalizar(v).startsWith(w)) r.push([v, 'Tu variable']);
    for (const k in FORMAS) if (k.startsWith(w) && k !== w) r.push([k, FORMAS[k]]);
    for (const k in INCORPORADAS) if (k.startsWith(w) && k !== w) r.push([k, INCORPORADAS[k].desc]);
    if (!r.length) return;
    this.prefijo = m[1].length; this.lista.innerHTML = r.slice(0, 6).map(([v, d], i) => `<button type="button" tabindex="-1" data-v="${v}"><code>${v}</code>${i ? '' : ' · Tab'}<small>${esc(d)}</small></button>`).join('');
    const car = this.ancho ??= (() => { const s = document.createElement('span'); s.textContent = 'm'.repeat(50); s.style.cssText = 'position:absolute;visibility:hidden'; this.pintado.append(s); const x = s.getBoundingClientRect().width / 50; s.remove(); return x; })();
    this.lista.style.left = `${12 + (linea.length - m[1].length) * car}px`; this.lista.style.top = `${12 + antes.split('\n').length * 22}px`; this.lista.hidden = false;
  }
  aceptar(v) { const p = this.area.selectionStart; this.area.setSelectionRange(p - this.prefijo, p); this.escribir(v); this.lista.hidden = true; }
}
