// La guía y la portada, en español y en inglés. La tabla de órdenes sale del vocabulario del lenguaje: nunca se desactualiza.
import { INCORPORADAS, CATEGORIAS, INGLES } from '../nucleo/palabras.js';
import { compilar } from '../nucleo/compilar.js';
import { cortar } from '../nucleo/lexico.js';
import { hijos } from '../nucleo/semantica.js';
import { en, CATEGORIAS_EN, ORDENES_EN, TIPOS_EN } from './idioma.js';
import { pintar } from './editor.js';
import { crearMarco } from './aislar.js';

export const REPO = 'https://github.com/oprbguitar/nuevo-lenguaje';
const L = (es, ing) => (en ? ing : es);
export const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const A = (url, t) => `<a href="${url}" target="_blank" rel="noopener">${t}</a>`;
const ene = (c, probar = true) => `<pre>${pintar(c)}</pre>${probar ? `<p><button type="button" class="enlace" data-probar="${esc(c)}">${L('Probar en el taller', 'Try it in the workshop')}</button></p>` : ''}`;
const cmd = c => `<pre>${esc(c)}</pre>`;
const tabla = (cab, filas) => `<div class="desliza" tabindex="0" role="region" aria-label="${esc(cab.join(', '))}"><table class="tabla"><thead><tr>${cab.map(c => `<th scope="col">${c}</th>`).join('')}</tr></thead><tbody>${filas.map(f => `<tr>${f.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const instalar = () => `${cmd(`git clone ${REPO}.git\ncd nuevo-lenguaje\nnode consola/ene.mjs portal encender`)}<p>${L('En Windows también puedes descargar el ZIP desde GitHub y abrir <strong>Encender portal</strong> con doble clic. En Linux y Mac: <code>sh encender.sh</code>. Lo único que necesitas instalar es', 'On Windows you can also download the ZIP from GitHub and double-click <strong>Encender portal</strong>. On Linux and Mac: <code>sh encender.sh</code>. The only thing to install is')} ${A('https://nodejs.org', 'Node.js')} ${L('22.13 o más nuevo.', '22.13 or newer.')}</p>`;

const SECCIONES = () => [
  ['empezar', L('Empezar', 'Getting started'), () => `
    <p>${L('Eñe es un lenguaje de programación con palabras en español. Escribes lo que quieres que pase, una orden por línea, y pulsas <strong>Ejecutar</strong>.', 'Eñe is a programming language whose words are in Spanish. You write what should happen, one command per line, and press <strong>Run</strong>. This guide is in English; the language itself, its error messages and the «In words» tab stay in Spanish, so it also works as Spanish practice.')}</p>
    ${ene('nombre = preguntar "¿Cómo te llamas?"\nmostrar "Hola, {nombre}"')}
    <h3>${L('Tres ideas y ya sabes leerlo', 'Three ideas and you can read it')}</h3>
    <p>${L('Los bloques terminan con <code>fin</code>. Las listas empiezan en 1. Lo que pones entre llaves dentro de un texto se reemplaza por su valor.', 'Blocks end with <code>fin</code> (end). Lists start at 1. Whatever you put between braces inside a text is replaced by its value.')}</p>
    <p>${L('Las tildes en las órdenes son opcionales: <code>función</code> y <code>funcion</code> son lo mismo. Si algo falla, el mensaje dice la línea, el motivo y una pista.', 'Accents in commands are optional: <code>función</code> and <code>funcion</code> are the same. If something fails, the message gives the line, the reason and a hint.')}</p>
    <h3>${L('En tu computadora', 'On your computer')}</h3>${instalar()}`],

  ['para-que', L('Para qué sirve', 'What it is for'), () => `
    <p>${L('Para aprender a programar sin aprender inglés primero, para pasar una idea en pseudocódigo a algo que funciona, y para hacer programas pequeños de verdad.', 'To learn programming without having to learn English first, to turn a pseudocode idea into something that runs, and to make small real programs.')}</p>
    ${tabla([L('Tipo', 'Kind'), L('Qué permite', 'What it allows'), L('Dónde corre', 'Where it runs')], [
      [L('Consola', 'Console'), L('Cálculos, juegos de texto, archivos', 'Calculations, text games, files'), L('Portal, terminal, Python', 'Portal, terminal, Python')],
      [L('Web y escritorio', 'Web and desktop'), L('Botones, campos, tablas, gráficos', 'Buttons, fields, tables, charts'), L('Un archivo HTML que abre en Windows, Linux y Mac', 'One HTML file that opens on Windows, Linux and Mac')],
      [L('Bases de datos', 'Databases'), L('Guardar, buscar, actualizar, borrar', 'Save, search, update, delete'), L('Memoria, navegador, JSON o SQLite', 'Memory, browser, JSON or SQLite')],
      [L('Dibujo y juegos 2D', '2D drawing and games'), L('Lápiz, formas, teclado, animación', 'Pencil, shapes, keyboard, animation'), L('Portal y HTML', 'Portal and HTML')],
      [L('Mundos 3D', '3D worlds'), L('Formas, giro, cámara', 'Shapes, rotation, camera'), L('WebGL; exporta a Blender, OBJ y STL', 'WebGL; exports to Blender, OBJ and STL')],
      [L('Conexiones', 'Connections'), L('IA, API de internet, Python, JavaScript', 'AI, internet APIs, Python, JavaScript'), L('Según el caso; ver más abajo', 'It depends; see below')]])}`],

  ['escribir', L('Cómo se escribe', 'How to write it'), () => `
    <h3>${L('Guardar y mostrar', 'Store and show')}</h3>${ene('precio = 25\ncantidad = 3\nmostrar "Total: {precio * cantidad} soles"')}
    <h3>${L('Decidir', 'Decide')}</h3>${ene('edad = preguntar_numero "¿Cuántos años tienes?"\nsi edad >= 18\n  mostrar "Puedes votar"\nsino si edad >= 12\n  mostrar "Ya casi"\nsino\n  mostrar "A jugar"\nfin')}
    <p>${L('Para comparar: <code>es</code>, <code>no es</code>, <code>&lt;</code>, <code>&gt;</code>, <code>&lt;=</code>, <code>&gt;=</code>, <code>contiene</code>. Para unir condiciones: <code>y</code>, <code>o</code>, <code>no</code>.', 'To compare: <code>es</code> (is), <code>no es</code> (is not), <code>&lt;</code>, <code>&gt;</code>, <code>&lt;=</code>, <code>&gt;=</code>, <code>contiene</code> (contains). To combine: <code>y</code> (and), <code>o</code> (or), <code>no</code> (not).')}</p>
    <h3>${L('Repetir', 'Repeat')}</h3>${ene('repetir 3 veces\n  mostrar "¡Hurra!"\nfin\n\npara i desde 1 hasta 5\n  mostrar i * i\nfin\n\npara cada fruta en ["pera", "uva"]\n  mostrar "Quiero {fruta}"\nfin')}
    <h3>${L('Enseñar órdenes nuevas', 'Teach new commands')}</h3>${ene('funcion area(base, altura)\n  devolver base * altura / 2\nfin\n\nmostrar area(6, 4)')}
    <h3>${L('Moldes: objetos con datos y acciones', 'Moldes: classes')}</h3>${ene('molde Mascota(nombre, energia)\n  funcion jugar()\n    mi.energia = mi.energia - 10\n    mostrar "{mi.nombre} jugó. Energía: {mi.energia}"\n  fin\nfin\n\nluna = nuevo Mascota("Luna", 100)\nluna.jugar()')}
    <h3>${L('Pantallas que responden', 'Screens that respond')}</h3>${ene('titulo "Contador"\ncuenta = 0\nnumero = texto "0"\n\nboton "Sumar" al pulsar\n  sumar 1 a cuenta\n  cambiar numero a cuenta\nfin')}`],

  ['bloques', L('Bloques y paso a paso', 'Blocks and stepping'), () => `
    <p>${L('Cambia entre <strong>Código</strong> y <strong>Bloques</strong> cuando quieras: son dos vistas del mismo programa. Cada bloque es un nudo del hilo; el hilo empieza arriba y se valida al llegar al nudo final, que se pinta de verde cuando todo se ejecutó.', 'Switch between <strong>Code</strong> and <strong>Blocks</strong> whenever you like: they are two views of the same program. Each block is a knot on the thread; the thread starts at the top and is validated at the last knot, which turns green once everything ran.')}</p>
    <p>${L('Arrastra piezas al hilo o tócalas para agregarlas. Con el teclado: elige un nudo, usa las flechas para moverlo y Suprimir para borrarlo.', 'Drag pieces onto the thread or tap them to add them. With the keyboard: focus a knot, use the arrows to move it and Delete to remove it.')}</p>
    <p>${L('<strong>Paso a paso</strong> detiene el programa antes de cada orden y muestra qué recuerda en ese momento.', '<strong>Step by step</strong> pauses before each command and shows what the program remembers at that moment.')}</p>`],

  ['ordenes', L('Todas las órdenes', 'All commands'), () => Object.keys(CATEGORIAS).map(c => { const l = Object.values(INCORPORADAS).filter(i => i.cat === c); return l.length ? `<h3>${en ? CATEGORIAS_EN[c] : CATEGORIAS[c]}</h3>${tabla([L('Orden', 'Command'), L('Qué hace', 'What it does')], l.map(i => [`<code>${i.nombre}(${esc(i.firma)})</code>`, esc(en ? ORDENES_EN[i.nombre] : i.desc)]))}` : ''; }).join('')],

  ['diccionario', L('Español e inglés', 'Spanish and English'), () => `<p>${L('Si después aprendes otro lenguaje, estas palabras ya las conoces.', 'If you already know another language, this is your dictionary.')}</p>${tabla(['Eñe', L('Otros lenguajes y SQL', 'Other languages and SQL')], Object.entries(INGLES).map(([a, b]) => [`<code>${a}</code>`, `<code>${esc(b)}</code>`]))}`],

  ['datos', L('Bases de datos', 'Databases'), () => `
    <p>${L('Las mismas palabras funcionan con distintos motores. La pestaña SQL enseña la orden equivalente.', 'The same words work with different engines. The SQL tab shows the equivalent statement.')}</p>
    ${ene('conectar base "biblioteca.db"\ncrear tabla libros con nombre texto, paginas numero\nguardar en libros {nombre: "Paco Yunque", paginas: 40}\nguardar en libros {nombre: "Los ríos profundos", paginas: 250}\n\nmostrar_tabla buscar en libros donde paginas > 100 ordenar por nombre')}
    ${tabla([L('Escribes', 'You write'), L('En la consola y el portal de tu equipo', 'Console and local portal'), L('En esta web o en un HTML', 'This website or an HTML file')], [
      ['<code>conectar base "memoria"</code>', L('Se borra al terminar', 'Erased when it ends'), L('Igual', 'Same')],
      ['<code>conectar base "datos.db"</code>', L('Archivo SQLite', 'SQLite file'), L('Se guarda en el navegador', 'Stored in the browser')],
      ['<code>conectar base "datos.json"</code>', L('Archivo JSON en la consola', 'JSON file in the console'), L('Se guarda en el navegador', 'Stored in the browser')]])}`],

  ['mundo3d', L('3D y Blender', '3D and Blender'), () => `
    ${ene('escena "cielo"\npiso 10, "pasto"\nc = cubo 2, "coral"\nmover c, 0, 1, 0\n\ncada cuadro\n  rotar c, 0, 1, 0\nfin')}
    <p>${L('Arrastra la vista para girarla y usa la rueda para acercarte. La altura es <code>y</code>. En <strong>Archivo</strong> puedes llevar la escena a Blender (un script de Python), a OBJ para otros programas o a STL para impresión 3D.', 'Drag the view to turn it and use the wheel to zoom. Height is <code>y</code>. Under <strong>File</strong> you can take the scene to Blender (a Python script), to OBJ for other tools or to STL for 3D printing.')}</p>
    <p>${L('En Blender: pestaña Scripting, abre el archivo y pulsa el botón de ejecutar.', 'In Blender: Scripting tab, open the file and press the run button.')}</p>`],

  ['ia', L('Inteligencia artificial', 'Artificial intelligence'), () => `
    <p>${L('El cuadro «¿Qué quieres crear?» funciona sin IA con reglas simples: entiende formas 3D, gráficos, registros con base de datos, tablas de multiplicar, calculadoras y cuentas regresivas.', 'The «What do you want to build?» box works without AI using simple rules: it understands 3D shapes, charts, database records, times tables, calculators and countdowns.')}</p>
    <p>${L('En el portal de tu computadora puedes conectar Claude, un servicio compatible con OpenAI o un modelo local con Ollama. Entonces la IA escribe programas completos, explica tu código y responde desde adentro de tus programas. El uso de los servicios en línea se paga a cada proveedor; Ollama es local.', 'On your own portal you can connect Claude, an OpenAI-compatible service or a local model through Ollama. The AI then writes full programs, explains your code and answers from inside your programs. Online services are billed by each provider; Ollama runs locally.')}</p>
    ${ene('idea = consultar ia "Dame una idea corta para un juego"\nmostrar idea', false)}
    <p>${L('La clave se guarda en un archivo de tu equipo. No llega al navegador ni al programa que ejecutas. En esta página web la IA no está disponible, justamente para no pedirte la clave.', 'The key is kept in a file on your computer. It never reaches the browser or the program you run. AI is not available on this website, precisely so we never ask for your key.')}</p>`],

  ['conexiones', L('Hablar con otros lenguajes', 'Talking to other languages'), () => `
    <p>${L('Eñe se traduce a JavaScript y a Python, y puede llevar trozos de ambos dentro.', 'Eñe translates to JavaScript and Python, and can carry pieces of both inside.')}</p>
    ${ene('lados = 6\n\ncodigo javascript\n  mostrar(`JavaScript ve que lados vale ${lados}`)\nfin codigo')}
    ${tabla([L('Conexión', 'Connection'), L('Dónde funciona', 'Where it works')], [
      ['<code>codigo javascript</code>', L('En todos lados', 'Everywhere')], ['<code>codigo python</code>', L('Consola, con Python instalado', 'Console, with Python installed')], ['<code>usar javascript "node:os" como so</code>', L('Consola: módulos de Node.js', 'Console: Node.js modules')], ['<code>usar "otro.ene"</code>', L('Consola', 'Console')], ['<code>pedir "https://…"</code>', L('En todos lados, si la API lo permite (CORS)', 'Everywhere, if the API allows it (CORS)')]])}
    <h3>${L('La consola', 'The console')}</h3>${cmd(`ene programa.ene                       ${L('ejecuta', 'run')}\nene                                    ${L('consola interactiva', 'interactive console')}\nene explicar programa.ene              ${L('lo cuenta en palabras', 'explain in words')}\nene traducir programa.ene --a python   ${L('muestra la traducción', 'show the translation')}\nene construir programa.ene --para web  ${L('crea un HTML; también escritorio, python, blender, obj, stl', 'build an HTML; also escritorio, python, blender, obj, stl')}\nene portal encender                    ${L('y ene portal apagar', 'and ene portal apagar')}`)}`],

  ['como', L('Cómo funciona por dentro', 'How it works inside'), () => `
    <p>${L('Eñe es un traductor escrito desde cero en JavaScript, sin dependencias. No llama a otro compilador para entender el español.', 'Eñe is a translator written from scratch in JavaScript, with no dependencies. It does not call another compiler to understand the Spanish.')}</p>
    <ol class="hilo historia">${[
      [L('Cortar en palabras', 'Cut into words'), L('El texto se separa en palabras, números, textos y signos.', 'The text is split into words, numbers, strings and signs.')],
      [L('Armar el árbol', 'Build the tree'), L('Las palabras se agrupan en órdenes y bloques. De este árbol salen el código ordenado y los bloques.', 'Words are grouped into commands and blocks. Both tidy code and the block view come from this tree.')],
      [L('Revisar el sentido', 'Check the meaning'), L('Busca nombres que no existen, valores del tipo equivocado y descuidos, antes de ejecutar.', 'Looks for missing names, wrong types and slips, before running.')],
      [L('Traducir', 'Translate'), L('A JavaScript, a Python, a palabras o, si la función solo usa números, a WebAssembly.', 'To JavaScript, to Python, to plain words or, for number-only functions, to WebAssembly.')],
      [L('Ejecutar aislado', 'Run isolated'), L('En el navegador, tu programa corre en un marco separado que no puede leer la página ni tu clave de IA.', 'In the browser your program runs in a separate frame that cannot read the page or your AI key.')]].map(([a, b]) => `<li style="--cat:var(--c-control)"><span class="nudo"></span><strong>${a}</strong><p>${b}</p></li>`).join('')}</ol>
    <h3>${L('¿Por qué JavaScript como base?', 'Why JavaScript as the base?')}</h3><p>${L('Porque ya está en todos los navegadores y sistemas, sus motores compilan a código máquina mientras el programa corre, y sirve igual para web, consola, bases de datos y 3D. Rust o C dan más control, pero obligarían a instalar un compilador antes del primer programa.', 'Because it is already in every browser and system, its engines compile to machine code while the program runs, and it covers web, console, databases and 3D alike. Rust or C give more control, but would require installing a compiler before the first program.')}</p>`],

  ['historia', L('De la máquina al español', 'From the machine to Spanish'), () => `
    <p>${L('La computadora solo entiende números. Cada escalón de esta historia permitió escribir más cerca de como pensamos.', 'A computer only understands numbers. Each step of this story let us write closer to the way we think.')}</p>
    <ol class="hilo historia">${[
      [L('Lenguaje máquina', 'Machine language'), L('Desde los años 40. Números que el procesador obedece. Esto suma dos valores en un procesador x86:', 'Since the 1940s. Numbers the processor obeys. This adds two values on an x86 processor:'), '01 D8'],
      [L('Ensamblador (bajo nivel)', 'Assembly (low level)'), L('Cada número recibe un nombre corto. Sigue atado a un procesador.', 'Each number gets a short name. Still tied to one processor.'), 'add eax, ebx'],
      ['Fortran, 1957 · COBOL, 1959', L('Fórmulas y palabras. Un compilador hace la traducción.', 'Formulas and words. A compiler does the translation.'), 'C = A + B'],
      ['C, 1972', L('Portátil y cercano a la máquina. Con él se escriben sistemas operativos.', 'Portable and close to the machine. Operating systems are written in it.'), 'int c = a + b;'],
      ['Python, 1991 · JavaScript, 1995', L('Alto nivel: la memoria se administra sola.', 'High level: memory manages itself.'), 'print(a + b)'],
      ['Rust, 2015 · WebAssembly, 2017', L('Seguridad de memoria sin perder velocidad, y un código máquina común para los navegadores.', 'Memory safety without losing speed, and a common machine code for browsers.'), 'let c = a + b;'],
      ['Eñe', L('La misma suma, en español. Puedes ver todos los escalones en las pestañas del taller.', 'The same sum, in Spanish. You can see every step in the workshop tabs.'), 'mostrar a + b']].map(([a, b, c]) => `<li style="--cat:var(--c-listas)"><span class="nudo"></span><strong>${a}</strong><p>${b}</p><pre>${esc(c)}</pre></li>`).join('')}</ol>`],

  ['proyectos', L('Otros proyectos', 'Related projects'), () => `
    <p>${L('Eñe no es el primero. Estos proyectos le mostraron el camino; si uno te sirve mejor, úsalo.', 'Eñe is not the first. These projects showed the way; if one suits you better, use it.')}</p>
    ${tabla([L('Proyecto', 'Project'), L('Qué es', 'What it is'), L('Diferencia con Eñe', 'How Eñe differs')], [
      [A('https://sourceforge.net/projects/pseint/', 'PSeInt'), L('Pseudocódigo en español con diagramas de flujo, muy usado para enseñar', 'Spanish pseudocode with flowcharts, widely used for teaching'), L('Eñe agrega pantallas, datos y 3D, y corre en el navegador', 'Eñe adds screens, data and 3D, and runs in the browser')],
      [A('https://github.com/lenguaje-latino/latino', 'Latino'), L('Lenguaje en español de propósito general, escrito en C', 'General-purpose Spanish language written in C'), L('Eñe trae portal, bloques y traducción a Python', 'Eñe ships a portal, blocks and translation to Python')],
      [A('https://github.com/es-js/esjs', 'EsJS'), L('JavaScript con palabras en español', 'JavaScript with Spanish words'), L('Eñe tiene gramática propia, sin llaves ni punto y coma', 'Eñe has its own grammar, no braces or semicolons')],
      [A('https://hedy.org', 'Hedy'), L('Lenguaje escolar por niveles, en decenas de idiomas', 'A classroom language with levels, in dozens of languages'), L('Eñe tiene un solo nivel y llega a aplicaciones', 'Eñe has a single level and reaches applications')],
      [A('https://github.com/wenyan-lang/wenyan', 'wenyan-lang'), L('Programar en chino clásico; se traduce a JavaScript y Python', 'Programming in classical Chinese; translates to JavaScript and Python'), L('La misma idea de traducción, para el español de hoy', 'The same translation idea, for today’s Spanish')],
      [A('https://en.wikipedia.org/wiki/Easy_Programming_Language', '易语言'), L('Lenguaje visual en chino para Windows', 'Visual language in Chinese for Windows'), L('Eñe muestra su código y no depende de Windows', 'Eñe’s code is public and not tied to Windows')],
      [A('https://developers.google.com/blockly', 'Blockly'), L('Biblioteca para construir editores de bloques', 'A library for building block editors'), L('Los bloques de Eñe son propios y se editan también como texto', 'Eñe’s blocks are its own and can be edited as text')]])}
    <h3>${L('¿Y las herramientas nuevas y veloces?', 'What about the new, fast tools?')}</h3>
    ${tabla([L('Herramienta', 'Tool'), L('Qué es', 'What it is'), L('Relación con Eñe', 'Relation to Eñe')], [
      [A('https://bun.com/blog/bun-joins-anthropic', 'Bun'), L('Motor de JavaScript que usa Claude Code. Anthropic lo compró en 2025', 'The JavaScript runtime used by Claude Code. Anthropic acquired it in 2025'), L('El código que genera Eñe es JavaScript estándar. No lo hemos probado con Bun', 'Eñe generates standard JavaScript. We have not tested it on Bun')],
      [A('https://ziglang.org', 'Zig'), L('Lenguaje de bajo nivel, alternativa a C', 'Low-level language, an alternative to C'), L('Rinde parecido a Rust: cuál gana depende del programa', 'Performs close to Rust: which one wins depends on the program')],
      [A('https://www.modular.com/blog/modular-26-5-mojo-1-0-is-here', 'Mojo'), L('Lenguaje parecido a Python para cálculo e IA. Llegó a 1.0 en 2026', 'Python-like language for computing and AI. Reached 1.0 in 2026'), L('Pensado para cálculo intensivo; Eñe, para aprender y crear', 'Built for heavy computing; Eñe for learning and creating')]])}`],

  ['portal', L('Usar y administrar el portal', 'Using and managing the portal'), () => `
    <p>${L('Hay dos formas de usar Eñe: la página pública, que no se instala, y el portal local, que corre en tu equipo.', 'There are two ways to use Eñe: the public page, with nothing to install, and the local portal, which runs on your computer.')}</p>
    ${tabla([L('Función', 'Feature'), L('Página pública', 'Public page'), L('Portal local', 'Local portal')], [[L('Taller, bloques, misiones y 3D', 'Workshop, blocks, missions and 3D'), L('Sí', 'Yes'), L('Sí', 'Yes')], [L('Bases de datos', 'Databases'), L('En el navegador', 'In the browser'), L('En el navegador o en un archivo SQLite', 'In the browser or in a SQLite file')], [L('Inteligencia artificial', 'Artificial intelligence'), 'No', L('Sí, con tu clave o un modelo local', 'Yes, with your key or a local model')], [L('Encender y apagar', 'Turn on and off'), L('No aplica', 'Not applicable'), L('Interruptor, Administrador o consola', 'Switch, Administrator or console')]])}
    <h3>${L('Encender y apagar', 'Turning on and off')}</h3>${cmd('ene portal encender\nene portal estado\nene portal apagar')}<p>${L('En Windows también sirven <strong>Encender portal</strong> y <strong>Apagar portal</strong>, con doble clic. Tu programa queda guardado en el navegador.', 'On Windows you can also double-click <strong>Encender portal</strong> and <strong>Apagar portal</strong>. Your program stays saved in the browser.')}</p>
    <h3>${L('Menú, temas y ayuda', 'Menu, themes and help')}</h3><ul><li>${L('El primer botón de la cabecera, o Ctrl + B, cambia el menú entre completo y compacto. En el celular lo abre y lo cierra.', 'The first button in the header, or Ctrl + B, switches the menu between full and compact. On a phone it opens and closes it.')}</li><li>${L('En «Vista» eliges entre cinco temas, dos de ellos de alto contraste.', 'Under “View” you choose from five themes, two of them high contrast.')}</li><li>${L('«Ayuda» explica la sección que tienes abierta y te sigue cuando cambias. Ciérrala con Escape.', '“Help” explains the section you have open and follows you as you move. Close it with Escape.')}</li></ul>`],
  ['problemas', L('Si algo falla', 'If something fails'), () => tabla([L('Qué pasa', 'What happens'), L('Qué hacer', 'What to do')], [
    [L('Hay un aviso rojo bajo el código', 'There is a red note under the code'), L('Pulsa el número de línea para ir al error. El aviso propone una corrección cuando puede.', 'Press the line number to jump to the error. The note suggests a fix when it can.')],
    [L('El programa no termina', 'The program does not finish'), L('Pulsa «Detener». Luego revisa que tus repeticiones tengan un final.', 'Press “Stop”. Then check that your loops have an end.')],
    [L('No veo los bloques', 'I cannot see the blocks'), L('Corrige primero el error del código: los bloques necesitan un programa completo.', 'Fix the code error first: blocks need a complete program.')],
    [L('Perdí mi programa anterior', 'I lost my previous program'), L('El taller recuerda solo el último código. Usa «Archivo», «Guardar en este navegador» para conservar varios. Si borras los datos del navegador, también se borran.', 'The workshop only remembers the latest code. Use “File”, “Save in this browser” to keep several. Clearing browser data deletes them too.')],
    [L('El portal no responde', 'The portal does not answer'), L('Enciéndelo otra vez con <code>ene portal encender</code> y recarga la página.', 'Turn it on again with <code>ene portal encender</code> and reload the page.')],
    [L('La IA no contesta', 'The AI does not answer'), L('Revisa la clave, el modelo y tu conexión en «Administrador».', 'Check the key, the model and your connection under “Administrator”.')]])],
  ['glosario', L('Glosario', 'Glossary'), () => tabla([L('Palabra', 'Word'), L('Significa', 'Meaning')], [
    [L('Orden', 'Command'), L('Algo que le pides a la computadora, como <code>mostrar</code>.', 'Something you ask the computer to do, like <code>mostrar</code>.')],
    ['Variable', L('Un nombre que recuerda un valor.', 'A name that remembers a value.')],
    [L('Función', 'Function'), L('Una orden nueva que tú inventas.', 'A new command that you invent.')],
    [L('Lista', 'List'), L('Varios valores en orden.', 'Several values in order.')],
    [L('Tabla', 'Table'), L('Datos en filas y columnas, dentro de una base de datos.', 'Data in rows and columns, inside a database.')],
    [L('Compilador', 'Compiler'), L('El programa que lee tu texto, lo revisa y lo traduce.', 'The program that reads your text, checks it and translates it.')],
    ['API', L('Una puerta para pedir datos o servicios a otro programa por internet.', 'A door for requesting data or services from another program over the internet.')],
    ['WebAssembly', L('El lenguaje de máquina que entienden los navegadores.', 'The machine language browsers understand.')]])],
  ['limites', L('Alcance y límites', 'Scope and limits'), () => `
    <p>${L('Esta es la versión 0.2. Sirve para aprender, enseñar y hacer aplicaciones pequeñas. Todavía no la uses para dinero, salud ni datos sensibles.', 'This is version 0.2. It is good for learning, teaching and small applications. Do not use it yet for money, health or sensitive data.')}</p>
    <ul><li>${L('A Python se traducen la lógica, la consola y los datos. Las pantallas, el dibujo y el 3D quedan para la web.', 'Logic, console and data translate to Python. Screens, drawing and 3D stay on the web.')}</li>
    <li>${L('A la máquina bajan solo las funciones de puros números, para estudiarlas. Los programas se ejecutan en JavaScript.', 'Only number-only functions reach the machine, for study. Programs run as JavaScript.')}</li>
    <li>${L('La aplicación de escritorio es una página que abre en su propia ventana del navegador; no es un .exe independiente.', 'The desktop app is a page that opens in its own browser window; it is not a standalone .exe.')}</li>
    <li>${L('No hay un servidor web propio ni cuentas de usuario: las aplicaciones guardan los datos en cada equipo.', 'There is no web server or user accounts: apps store data on each device.')}</li>
    <li>${L('El 3D usa formas simples. Todavía no importa modelos ni texturas.', '3D uses simple shapes. It does not import models or textures yet.')}</li></ul>
    <p>${A(REPO, L('Código, documentación y problemas conocidos en GitHub', 'Code, documentation and known issues on GitHub'))}. ${L('El código tiene licencia MIT: puedes usarlo, cambiarlo y compartirlo si conservas el aviso. Los programas que escribas son tuyos.', 'The code is MIT licensed: you can use, change and share it if you keep the notice. The programs you write are yours.')}</p>`],
];

export function pintarGuia(caja) {
  const s = SECCIONES();
  caja.innerHTML = `<div class="indice"><label for="buscar-guia">${L('Buscar en la documentación', 'Search the documentation')}</label><input id="buscar-guia" type="search" autocomplete="off" placeholder="${L('Por ejemplo: tabla, cubo, error', 'For example: table, cube, error')}"><p id="nota-guia" role="status"></p><nav aria-label="${L('Índice de la guía', 'Guide contents')}">${s.map(([id, t]) => `<a href="#guia/${id}">${t}</a>`).join('')}</nav></div><div class="guia-texto"><h2>${L('Guía de Eñe', 'Eñe guide')}</h2>${s.map(([id, t, f]) => `<section id="g-${id}"><h2>${t}</h2>${f()}</section>`).join('')}</div>`;
  const plano = x => x.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''), campo = caja.querySelector('#buscar-guia'), nota = caja.querySelector('#nota-guia');
  const partes = s.map(([id]) => { const nodo = caja.querySelector(`#g-${id}`); return { nodo, enlace: caja.querySelector(`a[href="#guia/${id}"]`), texto: plano(nodo.textContent) }; });
  const buscar = () => {
    const q = plano(campo.value.trim()); let n = 0;
    for (const p of partes) { const si = q.split(/\s+/).every(x => p.texto.includes(x)); p.nodo.hidden = p.enlace.hidden = !si; n += si; }
    nota.textContent = !q ? '' : n ? `${n} ${L(n === 1 ? 'tema encontrado' : 'temas encontrados', n === 1 ? 'topic found' : 'topics found')}` : L('Sin resultados. Prueba con otra palabra.', 'No results. Try another word.');
  };
  campo.oninput = buscar;
  // Un enlace directo a un tema siempre lo muestra, aunque la búsqueda lo hubiera ocultado.
  return id => { if (caja.querySelector(`#g-${id}`)?.hidden) { campo.value = ''; buscar(); } };
}

/* ---------- portada: el viaje de un programa, en vivo ---------- */
const DEMO = 'escena "noche"\nc = cubo 2, "naranja"\ncamara 3, 2.4, 4\n\ncada cuadro\n  rotar c, 0.6, 1, 0\nfin\n';
const MUESTRA = 'funcion doble(n)\n  devolver n * 2\nfin\n\nmostrar "El doble es {doble(21)}"\n';
const NOMBRES = { Funcion: 'función', Texto: 'texto', Numero: 'número', Nombre: 'nombre', Binario: 'operación', Llamada: 'llamar a', Expresion: 'orden', Asignar: 'guardar', ParaCada: 'para cada', Incrementar: 'sumar o restar', ConsultarIA: 'consultar ia' };
function arbol(n, prof = 0) {
  if (prof > 8) return ''; const dato = n.fn?.nombre ?? n.nombre ?? (n.k === 'Numero' ? n.v : n.op) ?? '';
  return `${'   '.repeat(Math.max(0, prof - 1))}${prof ? '└─ ' : ''}${NOMBRES[n.k] ?? n.k.toLowerCase()} ${typeof dato === 'object' ? '' : dato}\n${(h => [...h.e, ...h.s.flat()])(hijos(n)).filter(h => h !== n.fn).map(h => arbol(h, prof + 1)).join('')}`;
}

function viaje(fuente) {
  const p = compilar(fuente), m = p.maquina(), f = m.funciones[0];
  const palabras = cortar(fuente).filter(x => x.t !== 'nl' && x.t !== 'eof').slice(0, 40).map(x => `<span>${pintar(fuente.slice(x.i, x.f))}</span>`).join('');
  return { palabras, arbol: esc(p.ast.cuerpo.map(n => arbol(n)).join('').trimEnd()), js: esc(p.javascript({ vista: true }).trim()), py: esc(p.python().codigo.trim()), maquina: f ? `<code class="bytes">${f.pasos.map(x => x.bytes).filter(Boolean).map(b => (typeof b === 'string' ? b : [...b].map(y => y.toString(16).padStart(2, '0')).join(' '))).join(' ')}</code>` : L('Este programa no tiene funciones de puros números.', 'This program has no number-only functions.') };
}
export function pintarInicio(caja, tipos) {
  const paso = (id, t, d, html) => `<li style="--cat:var(--c-${id})"><span class="nudo"></span><div><h3>${t}</h3><p>${d}</p>${html}</div></li>`;
  caja.innerHTML = `
  <div class="portada"><div><h2>${L('Programa en español, de la idea al resultado', 'Program in Spanish, from idea to result')}</h2>
    <p>${L('Eñe es un lenguaje para pensar y crear en español. Escribe, une bloques o dilo con tus palabras: obtienes aplicaciones, bases de datos, dibujos y mundos 3D.', 'Eñe is a language for thinking and creating in Spanish. Write it, link blocks or just say it: you get apps, databases, drawings and 3D worlds.')}</p>
    <div class="fila-acciones"><a class="boton primario" href="#taller">${L('Empezar a programar', 'Start programming')}</a><a class="boton" href="#misiones">${L('Aprender con misiones', 'Learn with missions')}</a><a class="boton" href="${REPO}" target="_blank" rel="noopener">${L('Descargar desde GitHub', 'Download from GitHub')}</a></div></div>
    <div class="muestra"><div id="muestra-vista"></div><pre>${pintar(DEMO.trim())}</pre><button type="button" class="boton" id="muestra-boton"></button></div></div>
  <section class="viaje" aria-labelledby="t-viaje"><h2 id="t-viaje">${L('El viaje de tu programa', 'The journey of your program')}</h2><p>${L('Cambia el código del primer nudo y mira cómo se transforma hasta llegar a la máquina.', 'Change the code in the first knot and watch it transform all the way to the machine.')}</p>
    <ol class="hilo">
      ${paso('basico', L('Tú escribes en español', 'You write in Spanish'), L('Esto es lo único que tienes que hacer.', 'This is the only part you do.'), `<textarea id="viaje-codigo" rows="6" spellcheck="false" aria-label="${L('Código para probar', 'Code to try')}">${esc(MUESTRA)}</textarea><p class="mal" id="viaje-error" role="status"></p><button type="button" class="boton" id="viaje-ejecutar">${L('Ejecutar en el taller', 'Run in the workshop')}</button>`)}
      ${paso('control', L('Eñe separa las palabras', 'Eñe splits the words'), L('Reconoce órdenes, nombres, números y textos.', 'It recognizes commands, names, numbers and texts.'), '<div class="palabras" id="viaje-palabras"></div>')}
      ${paso('funciones', L('Entiende qué va dentro de qué', 'It understands what goes inside what'), L('Arma un árbol y revisa que tenga sentido.', 'It builds a tree and checks that it makes sense.'), '<pre id="viaje-arbol"></pre>')}
      ${paso('numeros', L('Lo traduce a otros lenguajes', 'It translates to other languages'), L('Funciona en la web como JavaScript y fuera de ella como Python.', 'It works on the web as JavaScript and elsewhere as Python.'), '<div class="dos"><div><h4>JavaScript</h4><pre id="viaje-js"></pre></div><div><h4>Python</h4><pre id="viaje-py"></pre></div></div>')}
      ${paso('datos', L('Llega a la máquina', 'It reaches the machine'), L('Los números de abajo son instrucciones reales de WebAssembly para la función del ejemplo.', 'The numbers below are real WebAssembly instructions for the function in the example.'), '<div id="viaje-maquina"></div>')}
    </ol></section>
  <section class="para-que" aria-labelledby="t-tipos"><h2 id="t-tipos">${L('Para qué sirve', 'What it is for')}</h2>${tabla([L('Tipo de programa', 'Kind of program'), L('Para qué', 'What for'), L('Qué permite', 'What it allows'), L('Ejemplo', 'Example')], tipos.map(x => { const e = en ? TIPOS_EN[x.id] : [x.nombre, x.sirve, x.permite], j = x.ejemplos[0]; return [`<strong>${e[0]}</strong>`, e[1], e[2], `<button type="button" class="enlace" data-ejemplo="${j[0]}">${en ? TIPOS_EN[j[0]][0] : j[1]}</button>`]; }))}
    <p><a href="#ejemplos">${L('Ver todos los ejemplos', 'See all examples')}</a> · <a href="#guia">${L('Leer la guía completa', 'Read the full guide')}</a></p></section>
  <section aria-labelledby="t-instalar"><h2 id="t-instalar">${L('Úsalo en tu computadora', 'Use it on your computer')}</h2><p>${L('Es gratis y su código está a la vista. Con el portal local tienes además archivos SQLite, conexión con IA, Python y la consola.', 'It is free and its code is public. The local portal adds SQLite files, AI connection, Python and the console.')}</p>${instalar()}</section>`;
  const $ = id => caja.querySelector('#' + id), area = $('viaje-codigo');
  const ver = () => { try { const v = viaje(area.value); $('viaje-error').textContent = ''; for (const k in v) $(`viaje-${k}`).innerHTML = v[k]; } catch (e) { $('viaje-error').textContent = e.completo?.() ?? e.message; } };
  let espera; area.oninput = () => { clearTimeout(espera); espera = setTimeout(ver, 200); }; ver();
  // La muestra es un programa de verdad, ejecutándose en su propio marco aislado.
  const vista = $('muestra-vista'), boton = $('muestra-boton'); let marco = null;
  const alternar = () => {
    if (marco) { marco.remove(); marco = null; } else { marco = crearMarco(L('Un cubo naranja que gira', 'A spinning orange cube')); vista.append(marco); }
    boton.textContent = marco ? L('Detener', 'Stop') : L('Ejecutar', 'Run');
  };
  addEventListener('message', e => { if (marco && e.source === marco.contentWindow && e.data?.tipo === 'listo') marco.contentWindow.postMessage({ ene: 1, tipo: 'correr', js: compilar(DEMO).javascript() }, '*'); });
  boton.onclick = alternar; boton.textContent = L('Ejecutar', 'Run'); if (!matchMedia('(prefers-reduced-motion: reduce)').matches) alternar();
  return { codigo: () => area.value, parar: () => { if (marco) alternar(); } };
}
