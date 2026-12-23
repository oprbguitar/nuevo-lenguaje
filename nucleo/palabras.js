// El vocabulario de Eñe. Es la única fuente de verdad: de aquí salen el resaltado,
// la paleta de bloques, la guía del portal y las sugerencias de los errores.

/** Quita tildes de las vocales y pasa a minúsculas. La ñ se respeta. */
export function normalizar(p) {
  return p.toLowerCase().normalize('NFD').replace(/n\u0303/g, 'ñ').replace(/[\u0300-\u036f]/g, '').normalize('NFC');
}

/** Palabras que no pueden usarse como nombre de variable. */
export const RESERVADAS = new Set(`si sino entonces fin repetir para cada desde hasta en mientras hacer funcion devolver
romper continuar y o no es verdadero falso nada intentar mostrar nuevo mi molde constante crear mod contiene`.split(/\s+/));

/** Palabras que solo son especiales según dónde aparecen. */
export const CONTEXTUALES = new Set(`veces paso segundos segundo cuadro con donde al como falla ordenar limite descendente
ascendente tabla base sumar restar agregar quitar cambiar guardar buscar actualizar borrar contar consultar ia conectar
usar codigo javascript python panel fila columna dentro de uno`.split(/\s+/));

export const INGLES = {
  si: 'if', sino: 'else', repetir: 'for / repeat', para: 'for', cada: 'each', mientras: 'while', funcion: 'function / def',
  devolver: 'return', romper: 'break', continuar: 'continue', y: 'and / &&', o: 'or / ||', no: 'not / !', es: '==',
  verdadero: 'true', falso: 'false', nada: 'null / None', intentar: 'try', mostrar: 'print / console.log', nuevo: 'new',
  mi: 'this / self', molde: 'class', constante: 'const', crear: 'let', fin: '} / end', contiene: 'includes / in',
  guardar: 'INSERT', buscar: 'SELECT', actualizar: 'UPDATE', borrar: 'DELETE', donde: 'WHERE', ordenar: 'ORDER BY',
};

export const CATEGORIAS = {
  basico: 'Hablar', control: 'Decidir y repetir', funciones: 'Funciones y moldes', texto: 'Texto', numeros: 'Números',
  listas: 'Listas y fichas', pantalla: 'Pantalla web', dibujo: 'Dibujo 2D', tres: 'Mundo 3D', datos: 'Base de datos',
  ia: 'Inteligencia artificial', mundo: 'Tiempo, red y archivos',
};

// a: espera (asíncrona) · p: necesita pantalla · r: tipo que devuelve · py: también existe en Python · c: solo en la consola
const D = [
  ['preguntar', 'basico', 'mensaje', 'Hace una pregunta y devuelve lo que la persona escribe.', { a: 1, r: 'txt', py: 1 }],
  ['preguntar_numero', 'basico', 'mensaje', 'Pregunta y devuelve un número. Insiste si no escriben uno.', { a: 1, r: 'num', py: 1 }],

  ['mayusculas', 'texto', 'texto', 'Convierte a MAYÚSCULAS.', { r: 'txt', py: 1 }],
  ['minusculas', 'texto', 'texto', 'Convierte a minúsculas.', { r: 'txt', py: 1 }],
  ['reemplazar', 'texto', 'texto, viejo, nuevo', 'Cambia todas las apariciones de un texto por otro.', { r: 'txt', py: 1 }],
  ['separar', 'texto', 'texto, separador', 'Parte un texto y devuelve una lista.', { py: 1 }],
  ['unir', 'texto', 'lista, separador', 'Junta una lista en un solo texto.', { r: 'txt', py: 1 }],
  ['recortar', 'texto', 'texto, desde, hasta', 'Devuelve un trozo del texto. La primera letra es la 1.', { r: 'txt', py: 1 }],
  ['limpiar_espacios', 'texto', 'texto', 'Quita los espacios de los extremos.', { r: 'txt', py: 1 }],
  ['como_texto', 'texto', 'valor', 'Convierte cualquier valor en texto.', { r: 'txt', py: 1 }],
  ['como_numero', 'texto', 'texto', 'Convierte un texto en número.', { r: 'num', py: 1 }],

  ['redondear', 'numeros', 'numero, decimales', 'Redondea. Los decimales son opcionales.', { r: 'num', py: 1 }],
  ['raiz', 'numeros', 'numero', 'Raíz cuadrada.', { r: 'num', py: 1 }],
  ['absoluto', 'numeros', 'numero', 'Quita el signo negativo.', { r: 'num', py: 1 }],
  ['azar', 'numeros', 'desde, hasta', 'Número entero al azar, incluyendo los extremos.', { r: 'num', py: 1 }],
  ['minimo', 'numeros', 'lista o números', 'El menor valor.', { r: 'num', py: 1 }],
  ['maximo', 'numeros', 'lista o números', 'El mayor valor.', { r: 'num', py: 1 }],
  ['suma', 'numeros', 'lista', 'Suma todos los números de una lista.', { r: 'num', py: 1 }],
  ['promedio', 'numeros', 'lista', 'Promedio de una lista.', { r: 'num', py: 1 }],
  ['seno', 'numeros', 'grados', 'Seno de un ángulo en grados.', { r: 'num', py: 1 }],
  ['coseno', 'numeros', 'grados', 'Coseno de un ángulo en grados.', { r: 'num', py: 1 }],

  ['longitud', 'listas', 'lista o texto', 'Cuántos elementos o letras hay.', { r: 'num', py: 1 }],
  ['ordenar_lista', 'listas', 'lista, campo', 'Devuelve la lista ordenada. El campo es opcional, para fichas.', { py: 1 }],
  ['invertir', 'listas', 'lista', 'Devuelve la lista al revés.', { py: 1 }],
  ['mezclar', 'listas', 'lista', 'Devuelve la lista en orden aleatorio.', { py: 1 }],
  ['elegir', 'listas', 'lista', 'Devuelve un elemento al azar.', { py: 1 }],
  ['numeros', 'listas', 'desde, hasta', 'Crea una lista de números seguidos.', { py: 1 }],
  ['filtrar', 'listas', 'lista, funcion', 'Se queda con los elementos que cumplen la función.', { a: 1, py: 1 }],
  ['transformar', 'listas', 'lista, funcion', 'Aplica una función a cada elemento.', { a: 1, py: 1 }],
  ['claves', 'listas', 'ficha', 'Los nombres de los datos de una ficha.', { py: 1 }],
  ['posicion', 'listas', 'lista, valor', 'En qué lugar está un valor. Devuelve 0 si no está.', { r: 'num', py: 1 }],

  ['ventana', 'pantalla', 'titulo, color', 'Pone título y color de fondo a la aplicación.', { p: 1 }],
  ['titulo', 'pantalla', 'texto', 'Un título grande.', { p: 1 }],
  ['subtitulo', 'pantalla', 'texto', 'Un título mediano.', { p: 1 }],
  ['texto', 'pantalla', 'texto', 'Un párrafo.', { p: 1 }],
  ['boton', 'pantalla', 'texto, color', 'Un botón. Se completa con «al pulsar».', { p: 1 }],
  ['campo', 'pantalla', 'etiqueta', 'Una casilla para escribir. Su contenido está en .valor', { p: 1 }],
  ['campo_numero', 'pantalla', 'etiqueta, inicial', 'Una casilla para números.', { p: 1 }],
  ['casilla', 'pantalla', 'etiqueta', 'Una casilla de verificación. .valor es verdadero o falso.', { p: 1 }],
  ['opciones', 'pantalla', 'etiqueta, lista', 'Una lista desplegable.', { p: 1 }],
  ['imagen', 'pantalla', 'direccion, descripcion', 'Muestra una imagen.', { p: 1 }],
  ['enlace', 'pantalla', 'texto, direccion', 'Un enlace a otra página.', { p: 1 }],
  ['mostrar_tabla', 'pantalla', 'lista de fichas', 'Dibuja una tabla con los datos.', { p: 1 }],
  ['grafico', 'pantalla', 'tipo, datos, titulo', 'Gráfico de "barras", "lineas" o "torta".', { p: 1 }],
  ['limpiar', 'pantalla', 'panel', 'Vacía un panel, o toda la pantalla.', { p: 1 }],
  ['aviso', 'pantalla', 'texto', 'Un mensaje que aparece y se va.', { p: 1 }],

  ['lienzo', 'dibujo', 'ancho, alto, color', 'Prepara una hoja para dibujar.', { p: 1 }],
  ['circulo', 'dibujo', 'x, y, radio, color', 'Dibuja un círculo.', { p: 1 }],
  ['rectangulo', 'dibujo', 'x, y, ancho, alto, color', 'Dibuja un rectángulo.', { p: 1 }],
  ['linea', 'dibujo', 'x1, y1, x2, y2, color', 'Dibuja una línea.', { p: 1 }],
  ['letrero', 'dibujo', 'x, y, texto, color', 'Escribe sobre el lienzo.', { p: 1 }],
  ['borrar_lienzo', 'dibujo', '', 'Limpia el lienzo.', { p: 1 }],
  ['avanzar', 'dibujo', 'pasos', 'El lápiz avanza dibujando.', { p: 1 }],
  ['retroceder', 'dibujo', 'pasos', 'El lápiz retrocede.', { p: 1 }],
  ['girar', 'dibujo', 'grados', 'El lápiz gira a la derecha. Negativo: a la izquierda.', { p: 1 }],
  ['ir_a', 'dibujo', 'x, y', 'Mueve el lápiz sin dibujar.', { p: 1 }],
  ['color_lapiz', 'dibujo', 'color', 'Cambia el color del lápiz.', { p: 1 }],
  ['grosor_lapiz', 'dibujo', 'grosor', 'Cambia el grosor del lápiz.', { p: 1 }],
  ['subir_lapiz', 'dibujo', '', 'Deja de dibujar al avanzar.', { p: 1 }],
  ['bajar_lapiz', 'dibujo', '', 'Vuelve a dibujar al avanzar.', { p: 1 }],

  ['escena', 'tres', 'color de fondo', 'Abre un mundo 3D. Arrástralo para girar la vista.', { p: 1, t: 1 }],
  ['cubo', 'tres', 'lado, color', 'Un cubo.', { p: 1, t: 1 }],
  ['caja', 'tres', 'ancho, alto, fondo, color', 'Una caja con las medidas que quieras.', { p: 1, t: 1 }],
  ['esfera', 'tres', 'radio, color', 'Una esfera.', { p: 1, t: 1 }],
  ['cilindro', 'tres', 'radio, alto, color', 'Un cilindro.', { p: 1, t: 1 }],
  ['cono', 'tres', 'radio, alto, color', 'Un cono.', { p: 1, t: 1 }],
  ['piramide', 'tres', 'base, alto, color', 'Una pirámide.', { p: 1, t: 1 }],
  ['rosquilla', 'tres', 'radio, grosor, color', 'Un toroide, como una dona.', { p: 1, t: 1 }],
  ['piso', 'tres', 'tamaño, color', 'Un suelo plano.', { p: 1, t: 1 }],
  ['mover', 'tres', 'objeto, x, y, z', 'Coloca un objeto en una posición.', { p: 1, t: 1 }],
  ['rotar', 'tres', 'objeto, x, y, z', 'Suma grados de giro en cada eje.', { p: 1, t: 1 }],
  ['escalar', 'tres', 'objeto, factor', 'Agranda o encoge un objeto.', { p: 1, t: 1 }],
  ['camara', 'tres', 'x, y, z', 'Desde dónde se mira la escena.', { p: 1, t: 1 }],

  ['esperar', 'mundo', 'segundos', 'Hace una pausa.', { a: 1, py: 1 }],
  ['fecha', 'mundo', '', 'La fecha de hoy.', { r: 'txt', py: 1 }],
  ['hora', 'mundo', '', 'La hora actual.', { r: 'txt', py: 1 }],
  ['pedir', 'mundo', 'direccion', 'Trae datos de una dirección de internet (API).', { a: 1, py: 1 }],
  ['a_json', 'mundo', 'valor', 'Convierte un valor a texto JSON.', { r: 'txt', py: 1 }],
  ['de_json', 'mundo', 'texto', 'Convierte texto JSON en listas y fichas.', { py: 1 }],
  ['leer_archivo', 'mundo', 'ruta', 'Lee un archivo de texto. Solo en la consola.', { a: 1, r: 'txt', py: 1, c: 1 }],
  ['escribir_archivo', 'mundo', 'ruta, texto', 'Escribe un archivo de texto. Solo en la consola.', { a: 1, py: 1, c: 1 }],
];

export const INCORPORADAS = Object.fromEntries(D.map(([nombre, cat, firma, desc, o]) => [nombre, { nombre, cat, firma, desc, ...o }]));

/** Distancia de edición: sirve para el «¿quisiste decir…?». */
function distancia(a, b) {
  let f = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const g = [i];
    for (let j = 1; j <= b.length; j++) g[j] = Math.min(g[j - 1] + 1, f[j] + 1, f[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    f = g;
  }
  return f[b.length];
}
export function parecida(palabra, candidatas) {
  const p = normalizar(palabra);
  if (p.length < 3) return null;
  let mejor = null, d = Math.max(1, Math.floor(p.length / 3)) + 0.5;
  for (const c of candidatas) { const k = distancia(p, normalizar(c)); if (k < d) { d = k; mejor = c; } }
  return mejor;
}

/** Todo error de Eñe se explica en español, con línea y una pista. */
export class ErrorEne extends Error {
  constructor(mensaje, linea = 0, columna = 0, pista = '') {
    super(mensaje); this.name = 'ErrorEne'; this.linea = linea; this.columna = columna; this.pista = pista;
  }
  completo() { return `${this.linea ? `Línea ${this.linea}: ` : ''}${this.message}${this.pista ? `\n  Pista: ${this.pista}` : ''}`; }
}
