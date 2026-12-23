// La pantalla de Eñe en el navegador: elementos, eventos, dibujo 2D, gráficos y 3D.
import { ErrorEne } from './palabras.js';
import { color } from './colores.js';
import { txt } from './ejecucion.js';
import { montar3D } from './mundo3d.js';

export const ESTILO = `
.ene{--t:#12181f;--s:#4a5561;--l:#cdd7df;--a:#0ca678;font:16px/1.55 "Public Sans","Segoe UI",sans-serif;color:var(--t);display:flex;flex-direction:column;gap:12px;align-items:flex-start;padding:20px;box-sizing:border-box;min-height:100%}
.ene *{box-sizing:border-box}.ene h1{font-size:28px;line-height:1.15;margin:0}.ene h2{font-size:20px;line-height:1.25;margin:4px 0 0}.ene p{margin:0;max-width:70ch;overflow-wrap:anywhere}
.ene button{font:600 16px/1.2 inherit;font-family:inherit;padding:11px 18px;min-height:44px;border:1px solid #0b7f5d;border-radius:8px;background:var(--a);color:var(--t);cursor:pointer;transition:filter .14s}
.ene button:hover{filter:brightness(1.08)}.ene button:active{filter:brightness(.92)}.ene :focus-visible{outline:2px solid #1098ad;outline-offset:2px}
.ene label{display:grid;gap:4px;font-size:14px;font-weight:600}.ene label.casilla{display:flex;align-items:center;gap:8px;min-height:44px}.ene label.casilla input{width:20px;height:20px;accent-color:var(--a)}
.ene input:not([type=checkbox]),.ene select{font:16px inherit;font-family:inherit;padding:9px 11px;min-height:44px;border:1px solid #71808d;border-radius:8px;background:#fff;color:var(--t);max-width:100%}
.ene .fila{display:flex;flex-wrap:wrap;gap:12px;align-items:flex-end}.ene .columna{display:flex;flex-direction:column;gap:12px;flex:1 1 200px}.ene .panel{display:flex;flex-direction:column;gap:10px;align-items:flex-start;width:100%;border:1px solid var(--l);border-radius:12px;padding:14px}
.ene img{max-width:100%;height:auto}.ene .desliza{max-width:100%;overflow-x:auto}.ene table{border-collapse:collapse;font-size:15px}.ene th,.ene td{padding:8px 14px 8px 0;border-bottom:1px solid var(--l);text-align:left}.ene td.n,.ene th.n{text-align:right;font-variant-numeric:tabular-nums}
.ene .panel:empty{display:none}.ene img,.ene canvas:not(.tres:only-child){border-radius:8px}.ene canvas{max-width:100%;display:block}.ene canvas.tres{width:100%;height:min(68vh,520px);touch-action:none;cursor:grab}.ene:has(>canvas.tres:only-child){padding:0;height:100%}.ene>canvas.tres:only-child{height:100%;min-height:200px}.ene figure{margin:0;width:100%;max-width:640px}.ene figcaption{font-weight:700;margin-bottom:6px}
.ene svg text{font:13px "Public Sans","Segoe UI",sans-serif;fill:var(--t)}.ene .aviso{position:fixed;left:50%;bottom:20px;transform:translateX(-50%);background:#12181f;color:#fff;padding:12px 18px;border-radius:8px;max-width:90vw;z-index:9}
@media (prefers-reduced-motion:reduce){.ene *{transition:none!important}}`;

const PALETA = ['#1098ad', '#e8590c', '#0b7f5d', '#c2255c', '#9a6700', '#5f3dc4', '#4a5561'];
const EVENTO = { pulsar: 'click', cambiar: 'change', escribir: 'input' };
const TECLAS = { arriba: 'ArrowUp', abajo: 'ArrowDown', izquierda: 'ArrowLeft', derecha: 'ArrowRight', espacio: ' ', enter: 'Enter', escape: 'Escape' };

class Elemento {
  constructor(nombre, nodo, caja = nodo) { Object.defineProperties(this, { nombreEne: { value: nombre }, nodo: { value: nodo }, caja: { value: caja } }); }
  get texto() { return this.nodo.textContent; } set texto(v) { this.nodo.textContent = txt(v); }
  get valor() { const n = this.nodo; return n.type === 'checkbox' ? n.checked : n.type === 'number' ? (n.value === '' ? 0 : Number(n.value)) : n.value ?? n.textContent; }
  set valor(v) { const n = this.nodo; if (n.type === 'checkbox') n.checked = Boolean(v); else if ('value' in n) n.value = v === null ? '' : txt(v); else n.textContent = txt(v); }
  get color() { return this.nodo.style.color; } set color(v) { this.nodo.style.color = color(v); }
  get fondo() { return this.nodo.style.background; } set fondo(v) { this.nodo.style.background = color(v); }
  get visible() { return !this.caja.hidden; } set visible(v) { this.caja.hidden = !v; this.caja.style.display = v ? '' : 'none'; }
  get activo() { return !this.nodo.disabled; } set activo(v) { this.nodo.disabled = !v; }
  get tamaño() { return parseFloat(this.nodo.style.fontSize) || 16; } set tamaño(v) { this.nodo.style.fontSize = `${v}px`; this.nodo.style.lineHeight = '1.25'; }
  get ancho() { return this.nodo.offsetWidth; } set ancho(v) { this.nodo.style.width = `${v}px`; }
}

/** Conecta la pantalla con un entorno de ejecución. `alUsar` avisa cuando el programa dibuja algo. */
export function instalarWeb($, raiz, { alUsar } = {}) {
  const doc = raiz.ownerDocument, pila = [raiz], limpiezas = []; let lienzo = null, escena3d = null;
  const falla = (m, p) => { throw new ErrorEne(m, $.l, 0, p); };
  const H = (tag, at = {}, ...hijos) => { const n = doc.createElement(tag); for (const k in at) if (k in n) n[k] = at[k]; else n.setAttribute(k, at[k]); n.append(...hijos); return n; };
  const poner = n => { alUsar?.(); pila.at(-1).append(n); return n; };
  const simple = (nombre, tag) => t => new Elemento(nombre, poner(H(tag, { textContent: txt(t ?? '') })));
  const entrada = (nombre, et, n, clase) => { const l = H('label', clase ? { className: clase } : {}); clase ? l.append(n, txt(et ?? '')) : l.append(txt(et ?? ''), n); poner(l); return new Elemento(nombre, n, l); };
  const nodoDe = (e, para) => (e instanceof Elemento ? e : falla(`«${para}» necesita un elemento de la pantalla y recibió ${txt(e, true)}.`, 'Guárdalo antes: b = boton "Aceptar"'));

  // ---------- dibujo 2D ----------
  function hoja(w = 480, h = 360, c = 'blanco') {
    const n = H('canvas', { width: w * 2, height: h * 2, role: 'img' }); n.setAttribute('aria-label', 'Dibujo del programa'); n.style.width = `${w}px`; n.style.aspectRatio = `${w}/${h}`; poner(n);
    const g = n.getContext('2d'); g.scale(2, 2); g.lineCap = g.lineJoin = 'round';
    lienzo = { n, g, w, h, c: color(c, '#ffffff'), lapiz: { x: w / 2, y: h / 2, a: -90, color: '#12181f', grosor: 2, abajo: true } };
    g.fillStyle = lienzo.c; g.fillRect(0, 0, w, h); return new Elemento('lienzo', n);
  }
  const L = () => { if (!lienzo) hoja(); return lienzo; };
  function avanzar(d) {
    $.num(d, '«avanzar»'); const { g, lapiz: p } = L(), x = p.x + Math.cos(p.a * Math.PI / 180) * d, y = p.y + Math.sin(p.a * Math.PI / 180) * d;
    if (p.abajo) { g.strokeStyle = p.color; g.lineWidth = p.grosor; g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(x, y); g.stroke(); }
    p.x = x; p.y = y; return null;
  }

  // ---------- gráficos ----------
  function serie(d) {
    if (Array.isArray(d)) return d.map((f, i) => (typeof f === 'number' ? [String(i + 1), f] : (() => { const v = Object.entries(f).filter(([k]) => k !== 'id'), n = v.find(x => typeof x[1] === 'number'); return [txt((v.find(x => typeof x[1] === 'string') ?? ['', i + 1])[1]), n ? n[1] : 0]; })()));
    if (d && typeof d === 'object') return Object.entries(d).map(([k, v]) => [k, $.num(v, 'el gráfico')]);
    return falla('El gráfico necesita una lista o una ficha.', 'Por ejemplo: grafico "barras", {lunes: 3, martes: 5}');
  }
  const S = (tag, at, t) => { const n = doc.createElementNS('http://www.w3.org/2000/svg', tag); for (const k in at) n.setAttribute(k, at[k]); if (t !== undefined) n.textContent = t; return n; };
  function grafico(tipo = 'barras', datos, titulo) {
    const s = serie(datos), k = txt(tipo).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); if (!s.length) falla('El gráfico no tiene datos.');
    const fig = H('figure'); if (titulo) fig.append(H('figcaption', { textContent: txt(titulo) }));
    const W = Math.min(640, Math.max(300, (raiz.clientWidth || 680) - 54)), bajo = k === 'torta' && W < 520, alto = k === 'barras' ? s.length * 38 + 8 : bajo ? 290 + s.length * 28 : 280, svg = S('svg', { viewBox: `0 0 ${W} ${alto}`, width: '100%', role: 'img', 'aria-label': `${titulo ? txt(titulo) + '. ' : ''}${s.map(([n, v]) => `${n}: ${txt(v)}`).join('; ')}` });
    const max = Math.max(0, ...s.map(x => x[1])), min = Math.min(0, ...s.map(x => x[1])), rango = max - min || 1;
    if (k === 'barras') {
      const izq = Math.min(190, 16 + Math.max(...s.map(x => x[0].length)) * 7.5), util = W - izq - 70, cero = izq + (-min / rango) * util;
      s.forEach(([n, v], i) => { const y = i * 38 + 6, w = Math.abs(v) / rango * util; svg.append(S('text', { x: izq - 10, y: y + 18, 'text-anchor': 'end' }, n), S('rect', { x: v < 0 ? cero - w : cero, y, width: Math.max(w, 1), height: 26, fill: PALETA[0] }), S('text', { x: (v < 0 ? cero : cero + w) + 8, y: y + 18, 'font-weight': 700 }, txt(v))); });
    } else if (k === 'lineas' || k === 'linea') {
      const X = i => 46 + (s.length === 1 ? 0 : i / (s.length - 1) * (W - 90)), Y = v => 240 - (v - min) / rango * 205;
      [min, min + rango / 2, max].forEach(v => svg.append(S('line', { x1: 46, x2: W - 20, y1: Y(v), y2: Y(v), stroke: '#cdd7df' }), S('text', { x: 38, y: Y(v) + 4, 'text-anchor': 'end' }, txt(Number(v.toPrecision(3))))));
      svg.append(S('polyline', { points: s.map((x, i) => `${X(i)},${Y(x[1])}`).join(' '), fill: 'none', stroke: PALETA[0], 'stroke-width': 3, 'stroke-linejoin': 'round' }));
      const salto = Math.ceil(s.length / 10); s.forEach(([n, v], i) => { const c = S('circle', { cx: X(i), cy: Y(v), r: 4.5, fill: PALETA[0] }); c.append(S('title', {}, `${n}: ${txt(v)}`)); svg.append(c); if (i % salto === 0) svg.append(S('text', { x: X(i), y: 266, 'text-anchor': 'middle' }, n)); });
    } else if (k === 'torta') {
      const pos = s.filter(x => x[1] > 0), total = pos.reduce((a, x) => a + x[1], 0) || 1; let a = -Math.PI / 2;
      pos.forEach(([n, v], i) => {
        const b = a + v / total * Math.PI * 2, P = t => `${140 + 125 * Math.cos(t)},${140 + 125 * Math.sin(t)}`, c = PALETA[i % PALETA.length];
        svg.append(pos.length === 1 ? S('circle', { cx: 140, cy: 140, r: 125, fill: c }) : S('path', { d: `M140,140 L${P(a)} A125,125 0 ${b - a > Math.PI ? 1 : 0} 1 ${P(b)} Z`, fill: c, stroke: '#fff', 'stroke-width': 2 }));
        svg.append(S('rect', { x: bajo ? 15 : 300, y: (bajo ? 285 : 24) + i * 28, width: 14, height: 14, fill: c }), S('text', { x: bajo ? 39 : 324, y: (bajo ? 297 : 36) + i * 28 }, `${n}: ${txt(v)} (${Math.round(v / total * 100)} %)`)); a = b;
      });
    } else falla(`No conozco el gráfico «${txt(tipo)}».`, 'Puedes usar "barras", "lineas" o "torta".');
    fig.append(svg); return new Elemento('gráfico', poner(fig));
  }
  function tabla(filas) {
    if (!Array.isArray(filas)) falla('«mostrar_tabla» necesita una lista de fichas.');
    const cols = [...new Set(filas.flatMap(f => Object.keys(f ?? {})))], num = c => filas.every(f => f[c] === null || typeof f[c] === 'number');
    const t = H('table', {}, H('thead', {}, H('tr', {}, ...cols.map(c => H('th', { textContent: c, className: num(c) ? 'n' : '' })))), H('tbody', {}, ...filas.map(f => H('tr', {}, ...cols.map(c => H('td', { textContent: f[c] === null || f[c] === undefined ? '—' : txt(f[c]), className: num(c) ? 'n' : '' }))))));
    return new Elemento('tabla', poner(H('div', { className: 'desliza' }, filas.length ? t : H('p', { textContent: 'Todavía no hay datos.' }))));
  }

  Object.assign($.f, {
    ventana: (t, c) => { alUsar?.(); doc.title = txt(t ?? 'Eñe'); if (c) { const f = color(c, '#fff'); raiz.style.background = f; if (doc.body) doc.body.style.background = f; } return null; },
    titulo: simple('título', 'h1'), subtitulo: simple('subtítulo', 'h2'), texto: simple('texto', 'p'),
    boton: (t, c) => { const e = new Elemento('botón', poner(H('button', { type: 'button', textContent: txt(t ?? 'Aceptar') }))); if (c) { e.fondo = c; e.nodo.style.borderColor = color(c); const [r, g, b] = [1, 3, 5].map(i => parseInt(color(c).slice(i, i + 2), 16)); e.nodo.style.color = r * 0.299 + g * 0.587 + b * 0.114 > 140 ? '#12181f' : '#fff'; } return e; },
    campo: (et, v) => entrada('campo', et, H('input', { type: 'text', value: v === undefined ? '' : txt(v) })), campo_numero: (et, v) => entrada('campo de número', et, H('input', { type: 'number', step: 'any', value: v === undefined ? '' : txt(v) })),
    casilla: et => entrada('casilla', et, H('input', { type: 'checkbox' }), 'casilla'), opciones: (et, l = []) => entrada('opciones', et, H('select', {}, ...l.map(o => H('option', { textContent: txt(o), value: txt(o) })))),
    imagen: (u, d) => new Elemento('imagen', poner(H('img', { src: txt(u), alt: txt(d ?? '') }))), enlace: (t, u) => { const url = txt(u); if (!/^(https?:|mailto:|#|\.?\/)/i.test(url)) falla('Un enlace debe empezar con https://'); return new Elemento('enlace', poner(H('a', { textContent: txt(t), href: url, target: '_blank', rel: 'noopener' }))); },
    mostrar_tabla: tabla, grafico, limpiar: p => { if (p === undefined) { raiz.replaceChildren(); lienzo = null; } else nodoDe(p, 'limpiar').nodo.replaceChildren(); return null; },
    aviso: t => { alUsar?.(); const n = H('div', { className: 'aviso', role: 'status', textContent: txt(t) }); raiz.append(n); setTimeout(() => n.remove(), 2800); return null; },
    lienzo: hoja, circulo: (x, y, r, c) => { const { g } = L(); g.fillStyle = color(c); g.beginPath(); g.arc($.num(x), $.num(y), Math.max(0, $.num(r)), 0, 7); g.fill(); return null; },
    rectangulo: (x, y, w, h, c) => { const { g } = L(); g.fillStyle = color(c); g.fillRect($.num(x), $.num(y), $.num(w), $.num(h)); return null; },
    linea: (x, y, X, Y, c) => { const { g, lapiz } = L(); g.strokeStyle = color(c, '#12181f'); g.lineWidth = lapiz.grosor; g.beginPath(); g.moveTo($.num(x), $.num(y)); g.lineTo($.num(X), $.num(Y)); g.stroke(); return null; },
    letrero: (x, y, t, c) => { const { g } = L(); g.fillStyle = color(c, '#12181f'); g.font = '600 18px "Public Sans","Segoe UI",sans-serif'; g.fillText(txt(t), $.num(x), $.num(y)); return null; },
    borrar_lienzo: () => { const l = L(); l.g.fillStyle = l.c; l.g.fillRect(0, 0, l.w, l.h); return null; },
    avanzar, retroceder: d => avanzar(-$.num(d)), girar: g => { L().lapiz.a += $.num(g, '«girar»'); return null; }, ir_a: (x, y) => { Object.assign(L().lapiz, { x: $.num(x), y: $.num(y) }); return null; },
    color_lapiz: c => { L().lapiz.color = color(c, '#12181f'); return null; }, grosor_lapiz: n => { L().lapiz.grosor = $.num(n); return null; }, subir_lapiz: () => { L().lapiz.abajo = false; return null; }, bajar_lapiz: () => { L().lapiz.abajo = true; return null; },
  });
  Object.assign($, {
    evento(e, tipo, g) {
      if (tipo === 'presionar') {
        const k = txt(e), q = TECLAS[k.toLowerCase()] ?? k, oir = ev => { if (ev.key === q || ev.key.toLowerCase() === q.toLowerCase()) { if (ev.key.startsWith('Arrow') || ev.key === ' ') ev.preventDefault(); $.seguro(g); } };
        doc.addEventListener('keydown', oir); limpiezas.push(() => doc.removeEventListener('keydown', oir)); return;
      }
      nodoDe(e, `al ${tipo}`).nodo.addEventListener(EVENTO[tipo], () => $.seguro(g));
    },
    abrir(clase) { const n = poner(H('div', { className: clase })); pila.push(n); return new Elemento(clase, n); },
    entrar(e) { pila.push(nodoDe(e, 'dentro de').nodo); }, cerrar() { if (pila.length > 1) pila.pop(); },
    cambiar(e, v) { const n = nodoDe(e, 'cambiar'); if ('value' in n.nodo && n.nodo.tagName !== 'BUTTON') n.valor = v; else n.texto = v; },
  });
  return {
    escena(e) {
      const n = H('canvas', { className: 'tres', tabIndex: 0, role: 'img' }); n.setAttribute('aria-label', 'Escena 3D. Usa las flechas para girar y + o - para acercar.'); poner(n); escena3d?.vista?.cerrar();
      const vista = montar3D(e, n); if (!vista) { n.replaceWith(H('p', { textContent: 'Tu navegador no permite dibujar en 3D (WebGL).' })); } escena3d = { escena: e, vista };
    },
    get escena3d() { return escena3d?.escena ?? null; }, limpiar() { limpiezas.forEach(f => f()); escena3d?.vista?.cerrar(); },
  };
}
