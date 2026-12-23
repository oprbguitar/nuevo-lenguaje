// El portal: une editor, bloques, ejecución, traducciones, misiones, guía e IA.
import { compilar, aEne } from '../nucleo/compilar.js';
import { recorrer } from '../nucleo/semantica.js';
import { MotorMemoria } from '../nucleo/datos.js';
import { empaquetar, MODULOS_PAGINA } from '../nucleo/empaquetar.js';
import { limpiarCodigo } from '../nucleo/guia-ia.js';
import { Editor, pintar } from './editor.js';
import { Bloques } from './bloques.js';
import { RUTAS, MISIONES, evaluar } from './misiones.js';
import { idea, ejemploCercano } from './ideas.js';
import { piezas } from './piezas.js';
import { crearMarco } from './aislar.js';
import { pintarGuia, pintarInicio, REPO } from './guia.js';
import { montarNavegacion, SECCIONES } from './navegacion.js';
import { pintarAdministrar } from './administrar.js';
import { en, t, cambiarIdioma, traducirPagina, TIPOS_EN, MISIONES_EN } from './idioma.js';

const $ = id => document.getElementById(id);
const el = (n, o = {}, ...h) => { const e = document.createElement(n), { data, ...r } = o; Object.assign(e, r); if (data) Object.assign(e.dataset, data); e.append(...h.filter(x => x != null)); return e; };
const memo = {
  leer(k, d = null) { try { return JSON.parse(localStorage.getItem('ene:' + k)) ?? d; } catch { return d; } },
  poner(k, v) { try { localStorage.setItem('ene:' + k, JSON.stringify(v)); return true; } catch { return false; } },
};
traducirPagina();
$('texto-idioma').textContent = en ? 'Español' : 'English';
$('idioma').setAttribute('aria-label', en ? 'Cambiar a español' : 'Switch to English'); $('idioma').lang = en ? 'es' : 'en';
$('idioma').onclick = () => { memo.poner('codigo', editor.valor); cambiarIdioma(); };

const BIENVENIDA = '# Tu primer programa. Pulsa Ejecutar.\nnombre = preguntar "¿Cómo te llamas?"\nmostrar "Hola, {nombre}. Contemos hasta despegar:"\n\npara i desde 3 hasta 1 paso -1\n  mostrar i\n  esperar 0.5\nfin\nmostrar "¡Despegue!"\n';
const E = { prog: null, error: null, servidor: null, panel: 'salida', modo: memo.leer('modo', 'codigo'), corriendo: false, mision: null, sql: [], corrida: null, marco: null, tipos: [], lineas: 0 };

/* ---------- editor, bloques y diagnóstico ---------- */
const editor = new Editor({ area: $('codigo'), pintado: $('pintado'), numeros: $('numeros'), franja: $('franja'), sugerencias: $('sugerencias'), caja: $('editor'), alCambiar: () => cambio() });
const bloques = new Bloques($('bloques'), { alCambiar: f => { editor.poner(f); revisar(); }, alElegir: m => decir(m) });
let espera;
function cambio() { clearTimeout(espera); editor.marcar(); espera = setTimeout(revisar, 220); }
function revisar() {
  clearTimeout(espera); const f = editor.valor; memo.poner('codigo', f); bloques.marcar();
  try { E.prog = compilar(f); E.error = null; editor.marcar(); } catch (e) { E.prog = null; E.error = e; if (e.linea) editor.marcar(e.linea, 'error'); }
  diagnosticar(); if (E.modo === 'bloques') dibujarBloques(); if (E.panel !== 'salida') pintarPanel(); pintarMision(); return !E.error;
}
const irLinea = n => el('button', { type: 'button', className: 'enlace', textContent: `${t('línea')} ${n}`, onclick: () => { modo('codigo'); editor.irA(n); } });
function diagnosticar() {
  const d = $('diagnostico'), e = E.error; d.className = `diagnostico${e ? ' error' : ''}`; d.replaceChildren();
  if (e) { d.append(el('strong', { textContent: e.message + ' ' })); if (e.linea) d.append('(', irLinea(e.linea), ') '); if (e.pista) d.append(el('div', { className: 'pista', textContent: `${t('Pista')}: ${e.pista}` })); return; }
  if (!E.prog.avisos.length) { d.textContent = t('Sin errores. Listo para ejecutar.'); return; }
  d.append(el('ul', {}, ...E.prog.avisos.slice(0, 4).map(a => el('li', {}, `${a.texto} (`, irLinea(a.lin), ')'))));
}
function decir(m, mal) { const d = $('diagnostico'); d.className = `diagnostico${mal ? ' error' : ''}`; d.textContent = m; }
function dibujarBloques() { const c = $('bloques'); if (E.prog) { bloques.dibujar(E.prog.ast); return; } bloques.ast = null; c.replaceChildren(el('p', { className: 'aviso-bloques', textContent: t('Corrige primero el error para ver los bloques.') }), el('button', { type: 'button', className: 'boton', textContent: t('Código'), onclick: () => modo('codigo') })); }
function modo(m) { E.modo = m; memo.poner('modo', m); $('editor').hidden = m === 'bloques'; $('bloques').hidden = m !== 'bloques'; $('modo-codigo').setAttribute('aria-pressed', m === 'codigo'); $('modo-bloques').setAttribute('aria-pressed', m === 'bloques'); if (m === 'bloques') dibujarBloques(); }
$('modo-codigo').onclick = () => modo('codigo'); $('modo-bloques').onclick = () => { revisar(); modo('bloques'); };
function cargar(codigo, { nota = '', mision = null } = {}) { detener(true); E.mision = mision; E.corrida = null; editor.poner(codigo); limpiarSalida(); $('pedido-nota').textContent = nota; revisar(); $('editor').scrollTop = 0; zona('programa'); if (location.hash !== '#taller') location.hash = 'taller'; }

/* ---------- paleta ---------- */
const PALETA = piezas(en);
function pintarPiezas() {
  const b = $('buscar-pieza').value.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''), plano = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''), caja = $('piezas'); caja.replaceChildren();
  PALETA.forEach((c, i) => {
    const l = c.piezas.filter(p => !b || plano(`${p.codigo} ${p.dice} ${c.nombre}`).includes(b)); if (!l.length) return;
    const d = el('details', { open: Boolean(b) || i < 2 }, el('summary', { textContent: c.nombre })); d.style.setProperty('--cat', `var(--c-${c.id})`);
    for (const p of l) d.append(el('button', { type: 'button', className: 'pieza', draggable: true, onclick: () => poner(p.codigo), ondragstart: e => { bloques.arrastra = { trozo: p.codigo }; e.dataTransfer.setData('text/plain', p.codigo); e.dataTransfer.effectAllowed = 'copy'; }, ondragend: () => { bloques.arrastra = null; bloques.limpiarLugar(); } }, el('code', { textContent: p.nombre ?? p.codigo.split('\n')[0] }), el('span', { textContent: p.dice })));
    caja.append(d);
  });
  if (!caja.children.length) caja.append(el('p', { textContent: t('No encontré piezas con ese nombre.') }));
}
function poner(c) { if (E.modo === 'bloques' && E.prog) bloques.insertar(c); else { modo('codigo'); editor.insertar(c); revisar(); } zona('programa'); piezasAbiertas(false); }
$('buscar-pieza').oninput = pintarPiezas;
const piezasAbiertas = v => { $('vista-taller').classList.toggle('piezas-abiertas', v); $('ver-piezas').setAttribute('aria-expanded', v); };
$('ver-piezas').onclick = () => piezasAbiertas($('ver-piezas').getAttribute('aria-expanded') !== 'true');

/* ---------- ejecutar ---------- */
const consola = $('consola');
function limpiarSalida() { consola.replaceChildren(el('div', { className: 'suave', textContent: t('Aquí verás lo que muestre tu programa.') })); E.lineas = 0; $('pantalla').replaceChildren(); $('pantalla').hidden = true; $('memoria').hidden = true; }
function linea(txt, c = '') { const abajo = consola.scrollHeight - consola.scrollTop - consola.clientHeight < 40; consola.append(el('div', { className: c, textContent: txt || ' ' })); if (++E.lineas > 2000) consola.firstElementChild.remove(); if (abajo) consola.scrollTop = consola.scrollHeight; }
function botones() { $('detener').disabled = !E.corriendo; $('ejecutar').disabled = $('pasos').disabled = false; }
function detener(callado) { if (E.marco) { E.marco.remove(); E.marco = null; } if (E.corriendo && !callado) linea(t('Programa detenido.'), 'suave'); E.corriendo = false; $('pasos-barra').hidden = true; $('memoria').hidden = true; consola.querySelector('form')?.remove(); if (!E.error) { editor.marcar(); bloques.marcar(); } botones(); }
function correr(pasoAPaso) {
  detener(true); if (!revisar()) { modo(E.modo); return; }
  verPanel('salida'); consola.replaceChildren(); E.lineas = 0; E.sql = []; E.corrida = { salida: '', termino: null }; E.corriendo = true; bloques.terminar(false);
  const conPantalla = E.prog.usos.pantalla, m = crearMarco(t('Resultado'));
  $('pantalla').hidden = !conPantalla; $('pantalla').replaceChildren(m);
  // Un marco oculto con «display:none» no dibuja, pero sí ejecuta: basta para programas de consola.
  E.marco = m; E.fuente = editor.valor; E.modoPasos = pasoAPaso ? 'manual' : null; E.js = E.prog.javascript({ depurar: Boolean(pasoAPaso) }); $('pasos-barra').hidden = !pasoAPaso; botones(); zona('resultado');
}
const alMarco = d => E.marco?.contentWindow.postMessage({ ene: 1, ...d }, '*');
const responder = (id, promesa) => promesa.then(valor => alMarco({ tipo: 'respuesta', id, valor }), e => alMarco({ tipo: 'respuesta', id, error: e.message, pista: e.pista ?? '' }));
addEventListener('message', ev => {
  if (!E.marco || ev.source !== E.marco.contentWindow || !ev.data?.ene) return; const d = ev.data;
  ({
    listo: () => alMarco({ tipo: 'correr', js: E.js, modo: E.modoPasos }),
    mostrar: () => { for (const l of d.lineas) { if (E.corrida.salida.length < 200000) E.corrida.salida += l + '\n'; } d.lineas.slice(-2000).forEach(l => linea(String(l))); },
    error: () => { linea(`${d.linea ? `Línea ${d.linea}: ` : ''}${d.mensaje}`, 'error'); if (d.pista) linea(`${t('Pista')}: ${d.pista}`, 'suave'); if (d.linea) { editor.marcar(d.linea, 'error', true); bloques.marcar(d.linea, 'error'); } },
    preguntar: () => preguntar(d.id, d.mensaje),
    ia: () => responder(d.id, pedirIA(d.pregunta, 'responder')), bd: () => responder(d.id, baseDatos(d.base, d.op)),
    sql: () => { E.sql.push(d.sql); if (E.sql.length > 300) E.sql.shift(); if (E.panel === 'sql') pintarPanel(); },
    paso: () => paso(d), escena: () => {}, escape: () => $('ejecutar').focus(),
    fin: () => { E.corrida.termino = d.termino; const vivo = d.termino && (E.prog?.usos.pantalla || E.prog?.usos.temporizador); if (d.termino) linea(t(vivo ? 'El programa sigue atento: usa la pantalla.' : 'El programa terminó.'), 'bien'); bloques.terminar(d.termino); $('pasos-barra').hidden = true; if (d.termino) { editor.marcar(); bloques.marcar(); } if (!vivo) E.corriendo = false; botones(); pintarMision(); },
    exportado: () => { E.alExportar?.(d.texto); E.alExportar = null; },
  })[d.tipo]?.();
});
function preguntar(id, mensaje) {
  const i = el('input', { autocomplete: 'off', type: 'text' }), f = el('form', {}, el('label', {}, el('span', { textContent: mensaje }), i), el('button', { className: 'boton primario', textContent: t('Responder') }));
  f.onsubmit = e => { e.preventDefault(); f.remove(); linea(`${mensaje} ${i.value}`, 'suave'); alMarco({ tipo: 'respuesta', id, valor: i.value }); };
  consola.append(f); zona('resultado'); consola.scrollTop = consola.scrollHeight; i.focus({ preventScroll: true });
}
let antes = {};
function paso({ linea: n, variables }) {
  editor.marcar(n, 'paso', true); bloques.marcar(n, 'activo'); const m = $('memoria'); m.hidden = false; const ks = Object.keys(variables ?? {});
  m.replaceChildren(el('strong', { textContent: `${t('Lo que recuerda en la línea')} ${n}` }), ks.length ? el('dl', {}, ...ks.flatMap(k => [el('dt', { textContent: k }), el('dd', { textContent: variables[k], className: antes[k] !== variables[k] ? 'nuevo' : '' })])) : el('p', { textContent: t('Todavía no recuerda nada.') })); antes = { ...variables };
}
$('ejecutar').onclick = () => correr(false); $('pasos').onclick = () => { antes = {}; correr(true); if (innerWidth < 768) zona('programa'); }; $('detener').onclick = () => detener();
$('siguiente').onclick = () => alMarco({ tipo: 'seguir' }); $('solo').onclick = () => alMarco({ tipo: 'modo', modo: 0.7 }); $('hasta-fin').onclick = () => { alMarco({ tipo: 'modo', modo: 0 }); $('pasos-barra').hidden = true; editor.marcar(); $('memoria').hidden = true; };

/* ---------- servidor local: IA, SQLite, interruptor ---------- */
async function api(ruta, datos) {
  let r; try { r = await fetch(`../api/${ruta}`, datos === undefined ? {} : { method: 'POST', headers: { 'content-type': 'application/json', 'x-ene-token': E.servidor?.token ?? '' }, body: JSON.stringify(datos) }); } catch { throw new Error(t('El portal no respondió. ¿Está encendido?')); }
  const j = await r.json().catch(() => ({ error: t('El portal no respondió. ¿Está encendido?') })); if (!r.ok || j.error) throw Object.assign(new Error(j.error ?? 'Error'), { pista: j.pista }); return j;
}
const SIN_IA = () => t('La inteligencia artificial necesita el portal de tu computadora, para que tu clave no salga de ahí. Descárgalo desde GitHub.');
const pedirIA = async (pregunta, tarea) => { if (!E.servidor) throw new Error(SIN_IA()); return (await api('ia', { pregunta, tarea })).respuesta; };
const motores = new Map(); let avisado = false;
async function baseDatos(base, op) {
  const archivo = !/\.json$/i.test(base); if (E.servidor && archivo) return (await api('bd', { base, op })).resultado;
  if (!E.servidor && !avisado) { avisado = true; linea(t('En la web guardo la base de datos dentro de este navegador. Para usar un archivo SQLite real, descarga el portal.'), 'suave'); }
  if (!motores.has(base)) motores.set(base, new MotorMemoria({ inicial: memo.leer(`bd:${base}`), guardar: x => memo.poner(`bd:${base}`, x) })); return motores.get(base).ejecutar(op);
}
// Solo el portal local vive en /portal/; la página pública no tiene servidor.
async function conocerServidor() { try { if (!location.pathname.startsWith('/portal/')) throw 0; const r = await fetch('../api/estado'); if (!r.ok) throw 0; E.servidor = await r.json(); if (!E.servidor.token) throw 0; } catch { E.servidor = null; } pintarServidor(); }
function pintarServidor() { $('ia-corto').textContent = en ? 'AI' : 'IA'; $('interruptor').hidden = !E.servidor; const l = Boolean(E.servidor?.ia?.lista); $('luz-ia').classList.toggle('si', l); $('texto-ia').textContent = t(l ? 'IA conectada' : 'Conectar IA'); if (!$('vista-administrar').hidden) administrar(); }
const administrar = () => pintarAdministrar($('vista-administrar'), { servidor: E.servidor, alConectar: () => $('abrir-ia').click(), alApagar: apagarPortal });
const apagarPortal = async () => { memo.poner('codigo', editor.valor); try { await api('apagar', {}); } catch { /* se apaga antes de contestar */ } detener(true); $('interruptor').setAttribute('aria-checked', 'false'); $('texto-interruptor').textContent = t('Apagado'); $('apagado').hidden = false; document.querySelector('.armazon').inert = document.querySelector('.barra').inert = $('barra-movil').inert = true; $('apagado').tabIndex = -1; $('apagado').focus(); setTimeout(volver, 2000); };
$('interruptor').onclick = apagarPortal;
async function volver() { try { const r = await fetch('../api/estado', { cache: 'no-store' }); if (r.ok) return location.reload(); } catch { /* sigue apagado */ } setTimeout(volver, 2000); }
$('abrir-ia').onclick = () => {
  const s = E.servidor; if (!s) { $('form-ia').replaceChildren(el('h2', { id: 'titulo-ia', textContent: t('Conectar IA') }), el('p', { textContent: SIN_IA() }), el('div', { className: 'acciones' }, el('button', { className: 'boton', textContent: t('Cerrar') }), el('a', { className: 'boton primario', href: $('descargar').href, target: '_blank', rel: 'noopener', textContent: t('Descargar') }))); return $('dialogo-ia').showModal(); }
  $('ia-proveedor').value = s.ia.proveedor; $('ia-modelo').value = s.ia.modelo; $('ia-url').value = s.ia.url; $('ia-clave').value = ''; $('ia-error').textContent = ''; $('ia-caja-clave').hidden = s.ia.proveedor === 'local'; $('dialogo-ia').showModal();
};
$('ia-proveedor').onchange = e => { const p = e.target.value; $('ia-modelo').value = p === 'claude' ? 'claude-opus-5-6' : ''; $('ia-url').value = ''; $('ia-caja-clave').hidden = p === 'local'; };
$('form-ia').onsubmit = async e => {
  if (!E.servidor || e.submitter?.value !== 'si') return; e.preventDefault(); const b = $('ia-guardar'); b.disabled = true; b.setAttribute('aria-busy', 'true');
  try { await api('ia/configurar', { proveedor: $('ia-proveedor').value, modelo: $('ia-modelo').value.trim(), url: $('ia-url').value.trim(), clave: $('ia-clave').value.trim() }); $('ia-clave').value = ''; await conocerServidor(); $('dialogo-ia').close(); } catch (x) { $('ia-error').textContent = x.message; } finally { b.disabled = false; b.removeAttribute('aria-busy'); }
};

/* ---------- «¿Qué quieres crear?» ---------- */
$('pedido').onsubmit = async e => {
  e.preventDefault(); const q = $('deseo').value.trim(), nota = $('pedido-nota'); if (!q) return $('deseo').focus(); const previo = editor.valor;
  const poner = (codigo, texto) => { cargar(codigo); nota.replaceChildren(texto + ' ', el('button', { type: 'button', className: 'enlace', textContent: t('Volver a lo anterior'), onclick: () => { cargar(previo); nota.textContent = ''; } })); };
  if (E.servidor?.ia?.lista) {
    const b = $('crear'); b.disabled = true; b.setAttribute('aria-busy', 'true'); nota.textContent = t('La IA está pensando…');
    try {
      let c = limpiarCodigo(await pedirIA(q, 'crear')), mal = null; try { compilar(c); } catch (x) { mal = x; }
      if (mal) { c = limpiarCodigo(await pedirIA(`${q}\n\nEscribiste este programa y tiene un error. Corrígelo.\n${c}\nError: ${mal.completo?.() ?? mal.message}`, 'crear')); mal = null; try { compilar(c); } catch (x) { mal = x; } }
      poner(c, t(mal ? 'La IA escribió un programa con un error. Está marcado abajo.' : 'La IA escribió este programa. Léelo antes de ejecutarlo.'));
    } catch (x) { nota.textContent = x.message; } finally { b.disabled = false; b.removeAttribute('aria-busy'); } return;
  }
  const r = idea(q); if (r) return poner(r.codigo, en ? `${t('Listo: armé')} «${r.dice}» ${t('con reglas simples, sin IA. Cámbialo a tu gusto.')}` : `Listo: armé ${r.dice} con reglas simples, sin IA. Cámbialo a tu gusto.`);
  const j = ejemploCercano(q); if (j) return poner(await traer(j), t('No sé armar eso todavía. Te abrí el ejemplo más parecido.'));
  nota.textContent = t('No encontré algo parecido. Prueba con: un cubo azul que gire, guardar libros con título y páginas, un gráfico con lunes 3 y martes 5.');
};

/* ---------- pestañas ---------- */
const tabs = [...document.querySelectorAll('.pestanas [role=tab]')];
function verPanel(p) { E.panel = p; tabs.forEach(b => { const s = b.dataset.panel === p; b.setAttribute('aria-selected', s); b.tabIndex = s ? 0 : -1; if (s) $('panel').setAttribute('aria-labelledby', b.id); }); $('salida').hidden = p !== 'salida'; $('panel').hidden = p === 'salida'; if (p !== 'salida') { pintarPanel(); $('panel').scrollTop = 0; } }
tabs.forEach((b, i) => { b.onclick = () => verPanel(b.dataset.panel); b.onkeydown = e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d) return; e.preventDefault(); const s = tabs[(i + d + tabs.length) % tabs.length]; s.focus(); s.click(); }; });
const copiar = txt => { const b = el('button', { type: 'button', className: 'boton', textContent: t('Copiar'), onclick: async () => { try { await navigator.clipboard.writeText(txt); b.textContent = t('Copiado'); } catch { getSelection().selectAllChildren($('panel').querySelector('pre')); } setTimeout(() => { b.textContent = t('Copiar'); }, 1500); } }); return b; };
const hexa = b => (typeof b === 'string' ? b : [...(b ?? [])].map(x => x.toString(16).padStart(2, '0')).join(' '));
function pintarPanel() {
  const c = $('panel'), P = E.prog, p = E.panel, nota = x => el('p', { textContent: t(x) }); c.replaceChildren();
  if (!P && p !== 'sql') return c.append(nota('Corrige el error para ver esta parte.'));
  if (p === 'palabras') {
    c.append(nota('Lo mismo, contado línea por línea. Sale del propio código, sin IA.'));
    if (E.servidor?.ia?.lista) { const b = el('button', { type: 'button', className: 'boton', textContent: t('Preguntar a la IA') }), z = el('div', { className: 'respuesta-ia', hidden: true }); b.onclick = async () => { b.disabled = true; z.hidden = false; z.textContent = t('La IA está pensando…'); try { z.textContent = await pedirIA(`Explícame este programa:\n${editor.valor}`, 'explicar'); } catch (x) { z.textContent = x.message; } b.disabled = false; }; c.append(el('div', { className: 'fila-acciones' }, b), z); }
    c.append(el('ol', { className: 'relato' }, ...P.explicacion().map(x => { const li = el('li', {}, el('button', { type: 'button', textContent: x.lin, ariaLabel: `${t('Ir a la línea')} ${x.lin}`, onclick: () => { modo('codigo'); zona('programa'); editor.irA(x.lin); } }), el('span', { textContent: x.texto })); li.lastChild.style.paddingLeft = `${x.nivel * 16}px`; return li; })));
  } else if (p === 'javascript') { const j = P.javascript({ vista: true }); c.append(nota('Así se escribe tu programa en JavaScript, el idioma de la web.'), el('div', { className: 'fila-acciones' }, copiar(j)), el('pre', { textContent: j })); }
  else if (p === 'python') {
    let y; try { y = P.python(); } catch (x) { return c.append(el('p', { textContent: x.message }), x.pista ? el('p', { textContent: x.pista }) : null ?? ''); }
    c.append(nota('Así se escribe tu programa en Python. Al descargarlo se incluyen las ayudas que necesita.'), el('div', { className: 'fila-acciones' }, copiar(y.codigo), el('button', { type: 'button', className: 'boton', textContent: t('Descargar .py'), onclick: () => bajar('programa.py', y.completo) })), el('pre', { textContent: y.codigo }));
  } else if (p === 'maquina') {
    const m = P.maquina(); if (!m.funciones.length) c.append(nota('Este programa no tiene funciones de puros números. Prueba el ejemplo «Hasta la máquina».'));
    else { c.append(nota('Las funciones de puros números bajan hasta WebAssembly, un lenguaje de máquina que entienden todos los navegadores. Estos son sus bytes reales.')); for (const f of m.funciones) c.append(el('h3', { textContent: `${f.nombre}(${f.params.join(', ')})` }), el('table', { className: 'instrucciones' }, el('thead', {}, el('tr', {}, ...['Bytes', 'Instrucción', 'Qué hace'].map(x => el('th', { scope: 'col', textContent: t(x) })))), el('tbody', {}, ...f.pasos.map(s => el('tr', {}, el('td', { textContent: hexa(s.bytes), title: hexa(s.bytes) }), el('td', { textContent: '\u00a0'.repeat(s.nivel * 2) + s.wat }), el('td', { textContent: s.dice })))))); }
    for (const o of m.omitidas) c.append(el('p', { textContent: `«${o.nombre ?? o}» ${t('no baja a la máquina:')} ${o.motivo ?? ''}` }));
  } else if (p === 'sql') c.append(nota(E.sql.length ? 'Esto es lo que tu programa le dijo a la base de datos, en SQL.' : 'Cada orden de datos que uses aparecerá aquí en SQL, el idioma de las bases de datos. Ejecuta el programa para verlo.'), el('pre', { textContent: E.sql.join('\n') }));
}

/* ---------- archivo ---------- */
const menu = $('menu'), verMenu = v => { menu.hidden = !v; $('boton-menu').setAttribute('aria-expanded', v); if (v) menu.querySelector('button').focus(); };
$('boton-menu').onclick = () => verMenu(menu.hidden); document.addEventListener('click', e => { if (!e.target.closest('.menu')) verMenu(false); });
menu.onkeydown = e => { const d = { ArrowDown: 1, ArrowUp: -1 }[e.key]; if (d) { e.preventDefault(); const b = [...menu.querySelectorAll('button')]; b[(b.indexOf(document.activeElement) + d + b.length) % b.length].focus(); } };
function bajar(nombre, texto, tipo = 'text/plain') { const a = el('a', { href: URL.createObjectURL(new Blob([texto], { type: `${tipo};charset=utf-8` })), download: nombre }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); }
const b64 = { a: s => btoa(String.fromCharCode(...new TextEncoder().encode(s))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''), de: s => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0))) };
const listo = () => { if (revisar()) return true; modo('codigo'); return false; };
async function exportarEscena(formato, nombre) {
  if (!listo()) return; if (!E.prog.usos.tres) return decir(t('Este programa no crea una escena 3D.'));
  const pide = () => new Promise(ok => { const fin = setTimeout(() => ok(null), 1500); E.alExportar = x => { clearTimeout(fin); ok(x); }; alMarco({ tipo: 'exportar', formato }); });
  // Si el código cambió, la escena abierta ya no sirve: hay que ejecutarlo otra vez.
  let x = E.marco && E.fuente === editor.valor ? await pide() : null; if (!x) { decir(t('Preparando la escena…')); correr(false); for (let i = 0; i < 12 && !x; i++) { await new Promise(r => setTimeout(r, 500)); if (E.corrida?.termino !== null) x = await pide(); } }
  diagnosticar(); if (x) bajar(nombre, x); else decir(t('Este programa no crea una escena 3D.'));
}
const ACCIONES = {
  nuevo: () => { if (!editor.valor.trim() || confirm(t('¿Vaciar el programa actual?'))) { cargar(''); if (E.modo === 'codigo') $('codigo').focus(); } },
  guardar: () => { $('nombre-programa').value = E.nombre ?? ''; $('dialogo-guardar').showModal(); }, abrir: () => { pintarGuardados(); $('dialogo-abrir').showModal(); },
  ordenar: () => { if (listo()) { editor.poner(aEne(E.prog.ast.cuerpo) + '\n'); revisar(); } },
  enlace: async () => { const u = `${location.origin}${location.pathname}#codigo=${b64.a(editor.valor)}`; try { await navigator.clipboard.writeText(u); decir(t('Enlace copiado.')); } catch { prompt(t('Copiar enlace'), u); } },
  ene: () => bajar(`${E.nombre ?? 'programa'}.ene`, editor.valor),
  html: async () => { if (!listo()) return; const fuentes = Object.fromEntries(await Promise.all(MODULOS_PAGINA.map(async m => [m, await (await fetch(`../nucleo/${m}.js`)).text()]))); bajar(`${E.nombre ?? 'programa'}.html`, empaquetar({ js: E.prog.javascript(), titulo: E.nombre ?? 'Programa Eñe', fuentes }), 'text/html'); },
  python: () => { if (!listo()) return; try { bajar('programa.py', E.prog.python().completo); } catch (x) { decir(`${x.message} ${x.pista ?? ''}`, true); } },
  blender: () => exportarEscena('blender', 'escena_blender.py'), obj: () => exportarEscena('obj', 'escena.obj'), stl: () => exportarEscena('stl', 'escena.stl'),
};
menu.onclick = e => { const a = e.target.closest('[data-accion]')?.dataset.accion; if (a) { verMenu(false); $('boton-menu').focus(); ACCIONES[a](); } };
$('form-guardar').onsubmit = e => { if (e.submitter?.value === 'no') return; const n = $('nombre-programa').value.trim(); if (!n) return e.preventDefault(); const g = memo.leer('programas', {}); g[n] = editor.valor; E.nombre = n; memo.poner('programas', g); decir(t('Guardado en este navegador.')); };
function pintarGuardados() { const g = memo.leer('programas', {}), ks = Object.keys(g); $('guardados').replaceChildren(...(ks.length ? ks.map(k => el('div', { className: 'guardado' }, el('button', { type: 'button', className: 'enlace', textContent: k, onclick: () => { E.nombre = k; cargar(g[k]); $('dialogo-abrir').close(); } }), el('button', { type: 'button', className: 'boton', textContent: t('Borrar'), ariaLabel: `${t('Borrar')} ${k}`, onclick: () => { delete g[k]; memo.poner('programas', g); pintarGuardados(); } }))) : [el('p', { textContent: t('No hay programas guardados todavía.') })])); }
$('archivo').onchange = async e => { const f = e.target.files[0]; if (!f) return; E.nombre = f.name.replace(/\.\w+$/, ''); cargar(await f.text()); e.target.value = ''; $('dialogo-abrir').close(); };

/* ---------- misiones y ejemplos ---------- */
const textoMision = m => (en && MISIONES_EN[m.id] ? { titulo: MISIONES_EN[m.id][0], meta: MISIONES_EN[m.id][1], pasos: MISIONES_EN[m.id][2], criterios: MISIONES_EN[m.id][3] } : { ...m, criterios: m.criterios.map(c => c.t) });
function pintarMisiones() {
  const hechas = new Set(memo.leer('logradas', []));
  $('vista-misiones').replaceChildren(el('h2', { textContent: t('Aprende haciendo') }), el('p', { textContent: t('Cada misión tiene un objetivo que se comprueba solo. Puedes hacerlas en cualquier orden.') }),
    el('div', { className: 'rutas' }, ...RUTAS.map((r, i) => el('section', {}, el('h3', { textContent: en ? MISIONES_EN.rutas[i] : r.nombre }), el('ol', { className: 'hilo' }, ...r.misiones.map(m => { const x = textoMision(m), si = hechas.has(m.id), li = el('li', { className: si ? 'lograda' : '' }, el('span', { className: 'nudo', textContent: si ? '✓' : '', ariaHidden: 'true' }), el('button', { type: 'button', className: 'mision-fila', onclick: () => empezar(m) }, el('strong', { textContent: x.titulo }), el('span', { textContent: `${x.meta} (${t(si ? 'lograda' : 'pendiente')})` }))); li.style.setProperty('--cat', `var(--c-${['basico', 'funciones', 'pantalla', 'tres'][i]})`); return li; }))))));
}
const empezar = m => cargar(m.inicial, { mision: m });
function pintarMision() {
  const c = $('mision-actual'), m = E.mision; c.hidden = !m; $('pedido').hidden = Boolean(m); if (!m) return;
  const x = textoMision(m), r = evaluar(m, E.prog, E.corrida, recorrer), todo = r.every(k => k.listo), abierta = c.querySelector('details')?.open && c.dataset.id === m.id; c.dataset.id = m.id;
  if (todo) memo.poner('logradas', [...new Set([...memo.leer('logradas', []), m.id])]);
  const sig = MISIONES[MISIONES.indexOf(m) + 1];
  c.replaceChildren(el('header', {}, el('strong', { textContent: todo ? `${t('Misión lograda')}: ${x.titulo}` : x.titulo }), el('button', { type: 'button', className: 'enlace', textContent: t('Dejar la misión'), onclick: () => { E.mision = null; pintarMision(); } })), el('p', { textContent: x.meta }),
    el('ul', {}, ...x.pasos.map(p => el('li', { textContent: p }))), el('ul', { className: 'criterios' }, ...r.map((k, i) => el('li', { className: k.listo ? 'listo' : '', textContent: `${k.listo ? '✓' : '○'} ${x.criterios[i]}` }))),
    todo ? (sig ? el('button', { type: 'button', className: 'boton primario', textContent: t('Siguiente misión'), onclick: () => empezar(sig) }) : el('a', { className: 'boton primario', href: '#ejemplos', textContent: t('Ejemplos') })) : el('details', { open: Boolean(abierta) }, el('summary', { textContent: t('Ver una pista') }), el('pre', { innerHTML: pintar(m.pista) })));
}
const traer = async n => (await fetch(`../ejemplos/${n}.ene`)).text();
const abrirEjemplo = async n => cargar(await traer(n));
function pintarEjemplos() {
  $('vista-ejemplos').replaceChildren(el('h2', { textContent: t('Qué puedes construir') }), el('p', { textContent: t('Cada tipo de programa, para qué sirve y con qué se conecta. Abre cualquiera y cámbialo.') }),
    ...E.tipos.map(x => { const [nom, sirve, permite] = en ? TIPOS_EN[x.id] : [x.nombre, x.sirve, x.permite]; return el('section', { className: 'tipo' }, el('div', {}, el('h3', { textContent: nom }), el('dl', {}, el('dt', { textContent: t('Para qué sirve') }), el('dd', { textContent: sirve }), el('dt', { textContent: t('Qué permite') }), el('dd', { textContent: permite }))), el('div', {}, ...x.ejemplos.map(([id, ti, de]) => { const [a, b] = en ? TIPOS_EN[id] : [ti, de]; return el('button', { type: 'button', className: 'mision-fila', onclick: () => abrirEjemplo(id) }, el('strong', { textContent: a }), el('span', { textContent: b })); }))); }));
}

/* ---------- navegación ---------- */
const VISTAS = SECCIONES.map(s => s.ruta), seguir = montarNavegacion({ memo, repo: REPO }); let portada = null, guiaLista = false;
function zona(z) { document.body.dataset.zona = z; document.querySelectorAll('.zonas-movil button').forEach(b => b.setAttribute('aria-pressed', b.dataset.zona === z)); }
document.querySelectorAll('.zonas-movil button').forEach(b => { b.onclick = () => zona(b.dataset.zona); });
function ir() {
  let h = decodeURIComponent(location.hash.slice(1));
  if (h.startsWith('codigo=')) { let c = null; try { c = b64.de(h.slice(7)); } catch { /* enlace incompleto */ } history.replaceState(null, '', '#taller'); if (c !== null) cargar(c, { nota: t('Este programa vino en un enlace. Léelo antes de ejecutarlo.') }); h = 'taller'; }
  const [v0, sub] = h.split('/'), v = VISTAS.includes(v0) ? v0 : E.servidor ? 'taller' : 'inicio';
  VISTAS.forEach(x => { $(`vista-${x}`).hidden = x !== v; }); seguir(v);
  document.body.dataset.vista = v;
  if (v === 'inicio' && !portada) { portada = pintarInicio($('vista-inicio'), E.tipos); $('viaje-ejecutar').onclick = () => { cargar(portada.codigo()); correr(false); }; }
  if (v !== 'inicio') portada?.parar();
  if (v === 'misiones') pintarMisiones(); if (v === 'ejemplos') pintarEjemplos(); if (v === 'administrar') administrar(); if (v === 'guia' && !guiaLista) { guiaLista = pintarGuia($('vista-guia')); }
  if (v === 'guia' && sub) guiaLista(sub);
  if (v === 'guia' && sub) document.getElementById(`g-${sub}`)?.scrollIntoView(); else $('principal').scrollTop = 0;
}
addEventListener('hashchange', ir);
$('principal').addEventListener('click', e => { const p = e.target.closest('[data-probar]'), j = e.target.closest('[data-ejemplo]'); if (p) cargar(p.dataset.probar.trimEnd() + '\n'); if (j) abrirEjemplo(j.dataset.ejemplo); });
document.querySelector('.saltar').onclick = e => { e.preventDefault(); $('principal').focus(); };
document.addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && e.key === 'Enter' && !$('vista-taller').hidden) { e.preventDefault(); correr(false); } if (e.key === 'Escape') { if (!menu.hidden) { verMenu(false); $('boton-menu').focus(); } piezasAbiertas(false); } });

/* ---------- arranque ---------- */
pintarPiezas(); limpiarSalida(); zona('programa');
await Promise.all([conocerServidor(), fetch('../ejemplos/indice.json').then(r => r.json()).then(j => { E.tipos = j.tipos; })]);
editor.poner(memo.leer('codigo') ?? BIENVENIDA); revisar(); modo(E.modo); ir();
