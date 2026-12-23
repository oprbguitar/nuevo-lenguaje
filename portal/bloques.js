// Bloques: otra forma de ver el mismo árbol. Editar un bloque cambia el código, y al revés.
import { analizar, analizarExpresion, aEne, aExpresion } from '../nucleo/compilar.js';
import { RESERVADAS } from '../nucleo/palabras.js';
import { t } from './idioma.js';

const CAT = { Mostrar: 'basico', Asignar: 'numeros', Incrementar: 'numeros', Si: 'control', Repetir: 'control', Para: 'control', ParaCada: 'control', Mientras: 'control', Romper: 'control', Continuar: 'control', Intentar: 'control', Funcion: 'funciones', Molde: 'funciones', Devolver: 'funciones', Evento: 'pantalla', Contenedor: 'pantalla', Dentro: 'pantalla', Cambiar: 'pantalla', Cada: 'mundo', Agregar: 'listas', Quitar: 'listas', Conectar: 'datos', CrearTabla: 'datos', GuardarEn: 'datos', Actualizar: 'datos', BorrarDe: 'datos', Crudo: 'mundo', Usar: 'mundo', Comentario: 'mundo' };
const EV = { pulsar: 'al pulsar', cambiar: 'al cambiar', escribir: 'al escribir', presionar: 'al presionar tecla' };
const cat = n => { if (n.k === 'Expresion' || n.k === 'Asignar') { const v = n.expr ?? n.valor; if (v.k === 'Llamada' && v.fn.inc) return v.fn.inc.cat; if (v.k === 'ConsultarIA') return 'ia'; if (v.k === 'Consulta') return 'datos'; } return CAT[n.k] ?? 'funciones'; };

const nombre = t => { if (!/^[\p{L}_][\p{L}\p{N}_]*$/u.test(t) || RESERVADAS.has(t.toLowerCase())) throw new Error('Escribe un nombre sin espacios.'); return t; };
const X = (o, c, et) => ({ et: et ?? 'valor', lee: () => aExpresion(o[c]), pon: t => { o[c] = analizarExpresion(t); } });
const N = (o, c, et) => ({ et: et ?? 'nombre', lee: () => o[c], pon: t => { o[c] = nombre(t); } });
const Lista = (o, c, et) => ({ et, lee: () => o[c].map(e => aExpresion(e)).join(', '), pon: t => { o[c] = t.trim() ? analizarExpresion(`[${t}]`).items : []; } });
const Nombres = (o, c, et) => ({ et, lee: () => o[c].join(', '), pon: t => { o[c] = t.trim() ? t.split(',').map(x => nombre(x.trim())) : []; } });
/** Una línea completa editada como texto: para órdenes con muchas partes. */
const Entero = (n, et) => ({ et, lee: () => aEne([{ ...n, blanco: false }]), pon: t => { const c = analizar(t).cuerpo; if (c.length !== 1) throw new Error('Escribe una sola orden.'); for (const k in n) delete n[k]; Object.assign(n, c[0]); } });

function forma(n) {
  const c = (...cab) => ({ cab, cuerpos: [] });
  const con = (cab, ...cuerpos) => ({ cab, cuerpos });
  const llamada = e => {
    if (!(e.k === 'Llamada' && e.fn.inc)) return null;
    const ps = e.fn.inc.firma ? e.fn.inc.firma.split(', ') : [];
    return [e.fn.nombre.replace(/_/g, ' '), ...ps.slice(0, Math.max(e.args.length + 1, 1)).flatMap((p, i) => [{ chico: p }, { et: `${p} (opcional)`, lee: () => (e.args[i] ? aExpresion(e.args[i]) : ''), pon: t => { if (!t.trim()) e.args.length = Math.min(e.args.length, i); else e.args[i] = analizarExpresion(t); } }])];
  };
  switch (n.k) {
    case 'Mostrar': return c('mostrar', Lista(n, 'args', 'lo que se muestra'));
    case 'Asignar': case 'Expresion': {
      const v = n.expr ?? n.valor, ll = llamada(v), cab = [...(n.k === 'Asignar' ? [n.constante ? 'constante' : n.crear ? 'crear' : '', X(n, 'destino', 'nombre'), '='] : []), ...(ll ?? [X(n, n.expr ? 'expr' : 'valor')])];
      return n.manejador ? con(cab, [[EV[n.manejador.evento]], n.manejador.cuerpo]) : c(...cab);
    }
    case 'Incrementar': return c(n.signo === '+' ? 'sumar' : 'restar', X(n, 'valor'), 'a', X(n, 'destino', 'variable'));
    case 'Si': return con(['si', X(n.ramas[0], 'cond', 'condición')], [null, n.ramas[0].cuerpo], ...n.ramas.slice(1).map(r => [['si no, si', X(r, 'cond', 'condición')], r.cuerpo]), ...(n.sino ? [[['si no'], n.sino]] : []));
    case 'Repetir': return con(['repetir', X(n, 'veces', 'cantidad'), 'veces'], [null, n.cuerpo]);
    case 'Mientras': return con(['mientras', X(n, 'cond', 'condición')], [null, n.cuerpo]);
    case 'Para': return con(['para', N(n, 'var'), 'desde', X(n, 'desde', 'inicio'), 'hasta', X(n, 'hasta', 'final'), ...(n.paso ? ['paso', X(n, 'paso', 'paso')] : [])], [null, n.cuerpo]);
    case 'ParaCada': return con(['para cada', N(n, 'var'), 'en', X(n, 'lista', 'lista')], [null, n.cuerpo]);
    case 'Cada': return con(n.unidad === 'cuadro' ? ['cada cuadro'] : ['cada', X(n, 'valor', 'segundos'), 'segundos'], [null, n.cuerpo]);
    case 'Funcion': return con(['función', N(n, 'nombre'), { chico: 'recibe' }, Nombres(n, 'params', 'datos que recibe')], [null, n.cuerpo]);
    case 'Molde': return con(['molde', N(n, 'nombre'), { chico: 'con' }, Nombres(n, 'params', 'datos')], [null, n.metodos]);
    case 'Devolver': return n.valor ? c('devolver', X(n, 'valor')) : c('devolver');
    case 'Romper': return c('romper el ciclo'); case 'Continuar': return c('continuar con la siguiente vuelta');
    case 'Intentar': return con(['intentar'], [null, n.cuerpo], [['si falla', ...(n.error ? ['con', N(n, 'error', 'problema')] : [])], n.falla]);
    case 'Evento': return con([EV[n.evento], X(n, 'objetivo', 'elemento')], [null, n.cuerpo]);
    case 'Contenedor': return con([n.clase, ...(n.nombre ? [N(n, 'nombre')] : [])], [null, n.cuerpo]);
    case 'Dentro': return con(['dentro de', X(n, 'objetivo', 'panel')], [null, n.cuerpo]);
    case 'Agregar': return c('agregar', X(n, 'valor'), 'a', X(n, 'lista', 'lista')); case 'Quitar': return c('quitar', X(n, 'valor'), 'de', X(n, 'lista', 'lista'));
    case 'Cambiar': return c('cambiar', X(n, 'destino', 'elemento'), 'a', X(n, 'valor'));
    case 'Conectar': return c('conectar base', X(n, 'ruta', 'archivo'));
    case 'GuardarEn': return c('guardar en', N(n, 'tabla', 'tabla'), X(n, 'valor', 'ficha'));
    case 'CrearTabla': case 'Actualizar': case 'BorrarDe': case 'Usar': return c(Entero(n, 'orden'));
    case 'Comentario': return c('#', { et: 'comentario', lee: () => n.texto, pon: t => { n.texto = t.replace(/\n/g, ' ').trim(); } });
    case 'Crudo': return { cab: [`trozo de ${n.lenguaje}`], cuerpos: [], crudo: n.texto };
  }
  return c(n.k);
}

export class Bloques {
  constructor(caja, { alCambiar, alElegir }) {
    this.caja = caja; this.alCambiar = alCambiar; this.alElegir = alElegir; this.elegido = null; this.arrastra = null; this.lugar = null;
    caja.addEventListener('dragover', e => this.sobre(e)); caja.addEventListener('drop', e => this.soltar(e)); caja.addEventListener('dragleave', e => { if (!caja.contains(e.relatedTarget)) this.limpiarLugar(); });
  }
  /** `ast` ya revisado (así cada orden sabe su categoría). */
  dibujar(ast) {
    this.ast = ast; this.nodos = new Map(); const y = this.caja.scrollTop; this.caja.replaceChildren();
    const barra = document.createElement('div'); barra.className = 'acciones-bloque'; this.barra = barra; this.caja.append(barra);
    const ini = this.el('div', 'punta', t('Comienzo')); this.fin = this.el('div', 'punta', t('Fin'));
    this.caja.append(ini, this.hilo(ast.cuerpo, 'c'), this.fin); this.pintarBarra(); this.caja.scrollTop = y;
    if (this.foco) { this.caja.querySelector(`[data-campo="${CSS.escape(this.foco)}"]`)?.focus(); this.foco = null; }
  }
  el(t, c, x) { const n = document.createElement(t); if (c) n.className = c; if (x !== undefined) n.textContent = x; return n; }
  hilo(cuerpo, ruta) {
    if (!cuerpo.length) { const v = this.el('div', 'vacio', t('Trae una pieza aquí')); v.lista = cuerpo; return v; }
    const ol = this.el('ol', 'hilo'); ol.lista = cuerpo;
    cuerpo.forEach((n, i) => {
      const id = `${ruta}.${i}`, li = this.el('li'), f = forma(n), k = cat(n); li.style.setProperty('--cat', `var(--c-${k})`); li.dataset.id = id; li.dataset.lin = n.lin; this.nodos.set(id, { n, cuerpo, i });
      const nudo = this.el('button', 'nudo'); nudo.type = 'button'; nudo.draggable = true; const nom = f.cab.filter(x => typeof x === 'string').join(' ').trim() || 'bloque'; nudo.setAttribute('aria-label', `${t('Elegir')}: ${nom}, ${t('línea')} ${n.lin}. ${t('Flechas para mover, Suprimir para borrar.')}`); nudo.title = t('Arrástrame');
      nudo.onclick = () => this.elegir(id); nudo.ondragstart = e => { this.arrastra = { id }; e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', aEne([n])); }; nudo.ondragend = () => { this.arrastra = null; this.limpiarLugar(); };
      nudo.onkeydown = e => { const m = { ArrowUp: -1, ArrowDown: 1 }[e.key]; if (m) { e.preventDefault(); this.elegido = id; this.mover(m); } if (e.key === 'Delete') { e.preventDefault(); this.elegido = id; this.borrar(); } };
      const b = this.el('div', `bloque${n.k === 'Comentario' ? ' nota' : ''}`); b.append(this.cabeza(f.cab, id));
      if (f.crudo !== undefined) b.append(this.el('pre', '', f.crudo));
      f.cuerpos.forEach(([cab, c], j) => { if (cab) b.append(this.cabeza(cab, `${id}.h${j}`)); const d = this.el('div', 'dentro'); d.append(this.hilo(c, `${id}.${j}`)); b.append(d); });
      li.append(nudo, b); if (id === this.elegido) li.classList.add('elegido'); ol.append(li);
    });
    return ol;
  }
  cabeza(partes, id) {
    const h = this.el('div', 'cabeza');
    partes.forEach((p, j) => {
      if (!p) return; if (typeof p === 'string') return h.append(this.el('span', '', p)); if (p.chico) return h.append(this.el('small', '', p.chico));
      const i = document.createElement('input'); i.value = p.lee(); i.size = Math.max(4, Math.min(34, i.value.length + 1)); i.setAttribute('aria-label', p.et); i.dataset.campo = `${id}:${j}`; i.spellcheck = false; i.autocomplete = 'off';
      i.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); i.blur(); } };
      i.onchange = () => { try { p.pon(i.value); i.classList.remove('mal'); const s = document.activeElement?.dataset?.campo; this.foco = s ?? null; this.alCambiar(aEne(this.ast.cuerpo) + '\n'); } catch (e) { i.classList.add('mal'); i.title = e.message; i.setAttribute('aria-invalid', 'true'); this.alElegir?.(e.message); } };
      h.append(i);
    });
    return h;
  }
  elegir(id) { this.elegido = this.elegido === id ? null : id; this.caja.querySelectorAll('li.elegido').forEach(l => l.classList.remove('elegido')); if (this.elegido) this.caja.querySelector(`li[data-id="${id}"]`)?.classList.add('elegido'); this.pintarBarra(); }
  pintarBarra() {
    const n = this.nodos.get(this.elegido)?.n; this.barra.replaceChildren(); if (!n) { this.elegido = null; this.barra.append(t('Arrastra piezas al hilo, o toca una para agregarla. Toca un nudo para mover o borrar.')); return; }
    const B = (x, f) => { const b = this.el('button', 'boton', t(x)); b.type = 'button'; b.onclick = f; this.barra.append(b); };
    B('Subir', () => this.mover(-1)); B('Bajar', () => this.mover(1)); B('Duplicar', () => { const { cuerpo, i, n: m } = this.nodos.get(this.elegido); cuerpo.splice(i + 1, 0, ...analizar(aEne([m])).cuerpo); this.listo(); }); B('Borrar', () => this.borrar());
  }
  listo() { this.alCambiar(aEne(this.ast.cuerpo) + '\n'); }
  mover(d) { const x = this.nodos.get(this.elegido); if (!x) return; const j = x.i + d; if (j < 0 || j >= x.cuerpo.length) return; x.cuerpo.splice(x.i, 1); x.cuerpo.splice(j, 0, x.n); const p = this.elegido.split('.'); p[p.length - 1] = j; this.elegido = p.join('.'); this.listo(); this.caja.querySelector(`li[data-id="${this.elegido}"]>.nudo`)?.focus(); }
  borrar() { const x = this.nodos.get(this.elegido); if (!x) return; x.cuerpo.splice(x.i, 1); this.elegido = null; this.listo(); }
  insertar(trozo) { const c = analizar(trozo).cuerpo, x = this.nodos.get(this.elegido); if (x) x.cuerpo.splice(x.i + 1, 0, ...c); else this.ast.cuerpo.push(...c); this.listo(); if (!x) this.caja.scrollTop = this.caja.scrollHeight; }
  limpiarLugar() { this.caja.querySelectorAll('.antes,.al-final').forEach(n => n.classList.remove('antes', 'al-final')); this.lugar = null; }
  sobre(e) {
    if (!this.ast) return; e.preventDefault(); this.limpiarLugar();
    let c = e.target.closest('.hilo,.vacio') ?? this.caja.querySelector('.hilo,.vacio'); if (!c) return;
    if (this.arrastra?.id && e.target.closest(`li[data-id="${this.arrastra.id}"]`)) return;
    if (c.classList.contains('vacio')) { c.classList.add('al-final'); this.lugar = { lista: c.lista, i: 0 }; return; }
    const lis = [...c.children], k = lis.findIndex(l => { const r = l.getBoundingClientRect(); return e.clientY < r.top + Math.min(r.height / 2, 30); });
    if (k < 0) { c.classList.add('al-final'); this.lugar = { lista: c.lista, i: lis.length }; } else { lis[k].classList.add('antes'); this.lugar = { lista: c.lista, i: k }; }
  }
  soltar(e) {
    e.preventDefault(); const l = this.lugar, a = this.arrastra; this.limpiarLugar(); this.arrastra = null; if (!l) return;
    if (a?.id) { const x = this.nodos.get(a.id); let i = l.i; if (x.cuerpo === l.lista && x.i < i) i--; x.cuerpo.splice(x.i, 1); l.lista.splice(i, 0, x.n); } else if (a?.trozo) l.lista.splice(l.i, 0, ...analizar(a.trozo).cuerpo); else return;
    this.elegido = null; this.listo();
  }
  marcar(linea, clase) { this.caja.querySelectorAll('li.activo,li.fallo').forEach(l => l.classList.remove('activo', 'fallo')); if (!linea) return; const l = this.caja.querySelector(`li[data-lin="${linea}"]`); l?.classList.add(clase === 'error' ? 'fallo' : 'activo'); l?.querySelector('.nudo').scrollIntoView({ block: 'nearest' }); }
  terminar(bien) { this.fin?.classList.toggle('lista', bien); if (this.fin) this.fin.textContent = t(bien ? 'Fin: todo se ejecutó' : 'Fin'); }
}
