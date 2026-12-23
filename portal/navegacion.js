// Una sola lista alimenta el menú, la barra móvil y la ayuda: agregar una sección aquí la hace aparecer en los tres.
import { en } from './idioma.js';

const svg = d => `<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
export const GRUPOS = [
  { id: 'descubrir', nombre: ['Descubrir', 'Discover'] },
  { id: 'crear', nombre: ['Crear y aprender', 'Create and learn'] },
  { id: 'pie', nombre: ['Apoyo', 'Support'] },
];
export const SECCIONES = [
  { ruta: 'inicio', grupo: 'descubrir', movil: true, nombre: ['Inicio', 'Home'], icono: svg('<path d="M4 11l8-7 8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z"/>'), doc: 'para-que',
    que: ['Presenta Eñe y muestra, en vivo, cómo tu texto se convierte en un programa.', 'Introduces Eñe and shows, live, how your text becomes a program.'],
    pasos: [['En «El viaje de tu programa», cambia el código del primer nudo.', 'Mira cómo cambian los nudos siguientes.', 'Pulsa «Ejecutar en el taller» para seguir trabajando con ese código.'], ['In “The journey of your program”, change the code in the first knot.', 'Watch the following knots change.', 'Press “Run in the workshop” to keep working on that code.']] },
  { ruta: 'ejemplos', grupo: 'descubrir', nombre: ['Ejemplos', 'Examples'], icono: svg('<rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><rect x="13" y="13" width="7" height="7" rx="2"/>'), doc: 'para-que',
    que: ['Programas listos, ordenados por tipo, para abrir y modificar.', 'Ready-made programs, sorted by kind, to open and change.'],
    pasos: [['Elige un tipo de programa: consola, web, datos, dibujo, 3D o conexiones.', 'Pulsa un ejemplo: se abre en el taller y reemplaza el código actual. Guarda antes el tuyo si lo necesitas.', 'Pulsa «Ejecutar» y cambia lo que quieras.'], ['Pick a kind of program: console, web, data, drawing, 3D or connections.', 'Press an example: it opens in the workshop and replaces the current code. Save yours first if you need it.', 'Press “Run” and change anything you like.']] },
  { ruta: 'taller', grupo: 'crear', movil: true, nombre: ['Taller', 'Workshop'], icono: svg('<path d="M9 7l-5 5 5 5M15 7l5 5-5 5"/>'), doc: 'bloques',
    que: ['Aquí escribes o armas tu programa, lo ejecutas y lo llevas a otros lenguajes.', 'Here you write or assemble your program, run it and take it to other languages.'],
    pasos: [['Escribe tu idea en «¿Qué quieres crear?», o elige una pieza de la lista.', 'Cambia entre «Código» y «Bloques» cuando quieras: son el mismo programa.', 'Pulsa «Ejecutar» o Ctrl + Enter. Con «Paso a paso» ves qué recuerda en cada línea.', 'Si hay un error, lee el aviso bajo el código: dice la línea y cómo corregirla.', 'En «Archivo» puedes guardar, compartir un enlace o descargar el programa.'], ['Type your idea in “What do you want to build?”, or pick a piece from the list.', 'Switch between “Code” and “Blocks” at any time: they are the same program.', 'Press “Run” or Ctrl + Enter. “Step by step” shows what it remembers at each line.', 'If there is an error, read the note under the code: it gives the line and how to fix it.', 'Under “File” you can save, share a link or download the program.']] },
  { ruta: 'misiones', grupo: 'crear', movil: true, nombre: ['Misiones', 'Missions'], icono: svg('<path d="M6 21V4M6 5h11l-2.500 4L17 13H6"/>'), doc: 'escribir',
    que: ['Diez retos cortos. Cada objetivo se marca solo cuando tu programa lo cumple.', 'Ten short challenges. Each goal ticks itself when your program meets it.'],
    pasos: [['Elige una misión; puedes hacerlas en cualquier orden.', 'Completa el código en el taller y pulsa «Ejecutar».', 'Si te trabas, abre «Ver una pista».', 'Lo que logras queda guardado en este navegador.'], ['Choose a mission; any order works.', 'Complete the code in the workshop and press “Run”.', 'If you get stuck, open “Show a hint”.', 'Your progress is saved in this browser.']] },
  { ruta: 'guia', grupo: 'pie', movil: true, nombre: ['Documentación', 'Documentation'], corto: ['Guía', 'Guide'], icono: svg('<path d="M5 4h10a4 4 0 0 1 4 4v12H8a3 3 0 0 1-3-3zM5 17a3 3 0 0 1 3-3h11"/>'), doc: 'empezar',
    que: ['Todo lo que Eñe puede hacer, con ejemplos que se abren en el taller.', 'Everything Eñe can do, with examples that open in the workshop.'],
    pasos: [['Escribe en «Buscar en la documentación» lo que necesitas.', 'O elige un tema del índice.', 'Pulsa «Probar en el taller» debajo de un ejemplo para usarlo.'], ['Type what you need in “Search the documentation”.', 'Or pick a topic from the contents.', 'Press “Try it in the workshop” under an example to use it.']] },
  { ruta: 'administrar', grupo: 'pie', nombre: ['Administrador', 'Administrator'], icono: svg('<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>'), doc: 'portal',
    que: ['Estado del portal de tu equipo: encendido, inteligencia artificial y datos.', 'Status of the portal on your computer: power, AI and data.'],
    pasos: [['Enciende el portal en tu equipo; en la página pública no hay nada que administrar.', 'Conecta o cambia la inteligencia artificial.', 'Apaga el portal cuando termines. Tu programa queda guardado en el navegador.'], ['Turn on the portal on your computer; the public page has nothing to manage.', 'Connect or change the AI.', 'Turn the portal off when you finish. Your program stays saved in the browser.']] },
];
export const TEMAS = [['claro', ['Claro', 'Light']], ['oscuro', ['Oscuro', 'Dark']], ['pastel', ['Pastel', 'Pastel']], ['contraste-claro', ['Alto contraste claro', 'High contrast, light']], ['contraste-oscuro', ['Alto contraste oscuro', 'High contrast, dark']]];
export const di = par => par[en ? 1 : 0];

const $ = id => document.getElementById(id);
const enlace = (s, corto) => `<a class="item" href="#${s.ruta}" data-ir="${s.ruta}" data-nombre="${di(s.nombre)}">${s.icono}<span class="nombre">${di(corto && s.corto ? s.corto : s.nombre)}</span></a>`;
const AYUDA = ['Ayuda', 'Help'], DESCARGAR = ['Descargar', 'Download'];

/** Arma el menú, la barra móvil, los temas y la ayuda. Devuelve cómo avisarles que cambió la sección. */
export function montarNavegacion({ memo, repo }) {
  const raiz = document.documentElement, boton = $('boton-lateral'), lateral = $('lateral'), fondo = $('fondo'), ayuda = $('ayuda'), angosta = matchMedia('(max-width:899px)');
  lateral.innerHTML = GRUPOS.map(g => `<div class="grupo ${g.id}" role="group" aria-label="${di(g.nombre)}">${g.id === 'pie' ? `<button type="button" class="item" id="abrir-ayuda" aria-expanded="false" aria-controls="ayuda" data-nombre="${di(AYUDA)}">${svg('<circle cx="12" cy="12" r="9"/><path d="M9.500 9.500a2.500 2.500 0 1 1 3.500 2.300c-.7.300-1 .8-1 1.700M12 17v.01"/>')}<span class="nombre">${di(AYUDA)}</span></button>` : `<p aria-hidden="true">${di(g.nombre)}</p>`}${SECCIONES.filter(s => s.grupo === g.id).map(s => enlace(s)).join('')}${g.id === 'pie' ? `<a class="item solo-cajon" href="${repo}" target="_blank" rel="noopener">${svg('<path d="M12 3v12m-5-5 5 5 5-5M4 20h16"/>')}<span class="nombre">${di(DESCARGAR)}</span></a>` : ''}</div>`).join('');
  $('barra-movil').innerHTML = SECCIONES.filter(s => s.movil).map(s => enlace(s, true)).join('');

  /* menú: completo o compacto en escritorio, cajón en pantallas angostas */
  let cajon = false;
  const pintar = () => { boton.setAttribute('aria-expanded', angosta.matches ? cajon : raiz.dataset.menu === 'completo'); lateral.classList.toggle('abierto', cajon); fondo.hidden = !cajon; for (const x of [$('principal'), $('barra-movil'), ayuda]) x.inert = cajon; $('vista-compacto').setAttribute('aria-checked', raiz.dataset.menu === 'compacto'); };
  const abrirCajon = v => { if (cajon === v) return; cajon = v; pintar(); if (v) (lateral.querySelector('[aria-current]') ?? lateral.querySelector('.item')).focus(); else boton.focus(); };
  const alternar = () => { if (angosta.matches) return abrirCajon(!cajon); raiz.dataset.menu = raiz.dataset.menu === 'compacto' ? 'completo' : 'compacto'; memo.poner('menu', raiz.dataset.menu); pintar(); };
  boton.onclick = alternar; fondo.onclick = () => abrirCajon(false); angosta.onchange = () => { cajon = false; pintar(); };
  lateral.addEventListener('click', e => { if (cajon && e.target.closest('a.item')) { cajon = false; pintar(); $('principal').focus({ preventScroll: true }); } });

  /* vista: temas y menú compacto, con el modelo de teclado de un botón de menú */
  const bVista = $('boton-vista'), menu = $('menu-vista');
  menu.innerHTML = `<p id="t-temas">${di(['Tema', 'Theme'])}</p><div role="group" aria-labelledby="t-temas">${TEMAS.map(([id, n]) => `<button type="button" role="menuitemradio" tabindex="-1" data-tema="${id}"><span class="muestra-tema" data-tema="${id}" aria-hidden="true"></span>${di(n)}</button>`).join('')}</div><button type="button" role="menuitemcheckbox" tabindex="-1" id="vista-compacto" class="aparte">${di(['Menú compacto', 'Compact menu'])}<kbd>Ctrl B</kbd></button>`;
  const opciones = [...menu.querySelectorAll('button')], temas = opciones.filter(b => b.dataset.tema);
  const marcar = () => temas.forEach(b => b.setAttribute('aria-checked', b.dataset.tema === raiz.dataset.tema));
  const verVista = (v, foco = true) => { if (menu.hidden === !v) return; menu.hidden = !v; bVista.setAttribute('aria-expanded', v); if (v) (temas.find(b => b.getAttribute('aria-checked') === 'true') ?? opciones[0]).focus(); else if (foco) bVista.focus(); };
  bVista.onclick = () => verVista(menu.hidden); temas.forEach(b => { b.onclick = () => { raiz.dataset.tema = b.dataset.tema; memo.poner('tema', b.dataset.tema); marcar(); }; }); $('vista-compacto').onclick = alternar;
  menu.onkeydown = e => { const v = opciones.filter(b => b.offsetParent), i = v.indexOf(document.activeElement), a = { ArrowDown: i + 1, ArrowUp: i - 1, Home: 0, End: v.length - 1 }[e.key]; if (a !== undefined) { e.preventDefault(); v[(a + v.length) % v.length].focus(); } if (e.key === 'Tab') verVista(false, false); };
  document.addEventListener('click', e => { if (!e.target.closest('.vista-menu')) verVista(false, false); });

  /* ayuda: explica la sección abierta y la sigue */
  const bAyuda = $('abrir-ayuda'); let ruta = 'inicio';
  if (!memo.leer('ayuda-vista')) bAyuda.classList.add('nueva');
  const pintarAyuda = () => {
    const i = SECCIONES.findIndex(s => s.ruta === ruta), s = SECCIONES[i], a = SECCIONES[i - 1], b = SECCIONES[i + 1];
    ayuda.innerHTML = `<header><h2 id="titulo-ayuda" tabindex="-1">${di(s.nombre)}</h2><button type="button" class="boton" id="cerrar-ayuda">${di(['Cerrar', 'Close'])}</button></header><p>${di(s.que)}</p><h3>${di(['Pasos', 'Steps'])}</h3><ol>${di(s.pasos).map(p => `<li>${p}</li>`).join('')}</ol><p><a href="#guia/${s.doc}">${di(['Leer más en la documentación', 'Read more in the documentation'])}</a></p><nav aria-label="${di(['Otras secciones', 'Other sections'])}">${a ? `<a class="boton" href="#${a.ruta}">${di(['Anterior', 'Previous'])}: ${di(a.nombre)}</a>` : ''}${b ? `<a class="boton" href="#${b.ruta}">${di(['Siguiente', 'Next'])}: ${di(b.nombre)}</a>` : ''}</nav>`;
    $('cerrar-ayuda').onclick = () => verAyuda(false);
  };
  const verAyuda = v => { if (ayuda.hidden === !v) return; if (cajon) { cajon = false; pintar(); } ayuda.hidden = !v; bAyuda.setAttribute('aria-expanded', v); if (v) { bAyuda.classList.remove('nueva'); memo.poner('ayuda-vista', true); pintarAyuda(); $('titulo-ayuda').focus(); } else (angosta.matches ? boton : bAyuda).focus(); };
  bAyuda.onclick = () => verAyuda(ayuda.hidden);

  document.addEventListener('keydown', e => {
    if ((e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey && e.key.toLowerCase() === 'b') { e.preventDefault(); alternar(); }
    if (e.key === 'Escape') { if (!menu.hidden) verVista(false); else if (cajon) abrirCajon(false); else if (ayuda.contains(document.activeElement)) verAyuda(false); }
  });
  marcar(); pintar();
  return r => { ruta = r; document.querySelectorAll('[data-ir]').forEach(a => { if (a.dataset.ir === r) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); }); if (!ayuda.hidden) pintarAyuda(); };
}
