// La paleta: trozos de código listos para insertar en el editor o soltar en los bloques.
import { INCORPORADAS, CATEGORIAS } from '../nucleo/palabras.js';
import { CATEGORIAS_EN, ORDENES_EN } from './idioma.js';

// [código, español, inglés]
const ESTRUCTURAS = {
  basico: [['mostrar "Hola"', 'Muestra un texto o un valor.', 'Shows a text or a value.'], ['# una nota', 'Un comentario. El programa lo ignora.', 'A comment. The program ignores it.']],
  numeros: [['puntos = 0', 'Guarda un valor con un nombre.', 'Stores a value under a name.'], ['sumar 1 a puntos', 'Aumenta una variable.', 'Increases a variable.'], ['restar 1 a puntos', 'Disminuye una variable.', 'Decreases a variable.']],
  control: [
    ['si 5 > 3\n  mostrar "Sí"\nfin', 'Hace algo solo si se cumple.', 'Does something only if it is true.'], ['si 5 > 3\n  mostrar "Sí"\nsino\n  mostrar "No"\nfin', 'Elige entre dos caminos.', 'Chooses between two paths.', 'si … sino … fin'],
    ['repetir 3 veces\n  mostrar "Hola"\nfin', 'Repite una cantidad de veces.', 'Repeats a number of times.'], ['para i desde 1 hasta 10\n  mostrar i\nfin', 'Cuenta de un número a otro.', 'Counts from one number to another.'],
    ['para cada fruta en ["pera", "uva"]\n  mostrar fruta\nfin', 'Recorre una lista.', 'Goes through a list.'], ['mientras verdadero\n  romper\nfin', 'Repite mientras se cumpla.', 'Repeats while it is true.'],
    ['intentar\n  mostrar como_numero("hola")\nsi falla con problema\n  mostrar problema\nfin', 'Prueba algo y atrapa el error.', 'Tries something and catches the error.']],
  funciones: [
    ['funcion doble(x)\n  devolver x * 2\nfin', 'Enseña una orden nueva.', 'Teaches a new command.'], ['molde Mascota(nombre, energia)\n  funcion jugar()\n    mi.energia = mi.energia - 10\n  fin\nfin', 'Un molde para crear objetos.', 'A class to create objects.'],
    ['usar "otro.ene"', 'Reutiliza otro archivo. En la consola.', 'Reuses another file. Console only.'], ['codigo javascript\n  mostrar("Hola desde JavaScript")\nfin codigo', 'Un trozo escrito en JavaScript.', 'A piece written in JavaScript.']],
  listas: [['lista = [10, 20, 30]', 'Una lista. El primer lugar es el 1.', 'A list. The first position is 1.'], ['agregar 5 a lista', 'Pone un valor al final.', 'Adds a value at the end.'], ['quitar 5 de lista', 'Saca un valor.', 'Removes a value.'], ['persona = {nombre: "Eva", edad: 8}', 'Una ficha: datos con nombre.', 'A record: named data.']],
  pantalla: [
    ['boton "Pulsa" al pulsar\n  aviso "¡Hola!"\nfin', 'Un botón que hace algo.', 'A button that does something.'], ['nombre = campo "Tu nombre"\nal cambiar nombre\n  aviso "Hola, {nombre.valor}"\nfin', 'Reacciona a lo que escriben.', 'Reacts to what is typed.'],
    ['fila\n  texto "Izquierda"\n  texto "Derecha"\nfin', 'Pone elementos lado a lado.', 'Places items side by side.'], ['panel resultados\n  texto "Aquí adentro"\nfin', 'Una zona que puedes vaciar y llenar.', 'An area you can empty and fill.']],
  dibujo: [['al presionar tecla "arriba"\n  mostrar "arriba"\nfin', 'Reacciona al teclado.', 'Reacts to the keyboard.']],
  tres: [['cada cuadro\n  # mueve algo aquí\nfin', 'Anima: se repite muchas veces por segundo.', 'Animates: repeats many times per second.']],
  datos: [
    ['conectar base "mis_datos.db"', 'Abre una base de datos.', 'Opens a database.'], ['crear tabla libros con nombre texto, paginas numero', 'Define una tabla.', 'Defines a table.'], ['guardar en libros {nombre: "Paco Yunque", paginas: 40}', 'Agrega una fila.', 'Adds a row.'],
    ['encontrados = buscar en libros donde paginas > 20 ordenar por nombre', 'Trae las filas que cumplen.', 'Gets the matching rows.'], ['total = contar en libros', 'Cuenta las filas.', 'Counts the rows.'], ['actualizar libros donde id es 1 con {paginas: 50}', 'Cambia filas.', 'Changes rows.'], ['borrar de libros donde id es 1', 'Elimina filas.', 'Deletes rows.']],
  ia: [['respuesta = consultar ia "Dame una idea para un juego"', 'Pregunta a la IA conectada.', 'Asks the connected AI.']],
  mundo: [['cada 1 segundos\n  mostrar hora()\nfin', 'Repite cada cierto tiempo.', 'Repeats every few seconds.']],
};
// Argumentos de muestra para cada orden incorporada: así la pieza funciona apenas se inserta.
const ARGS = {
  preguntar: 'nombre = preguntar "¿Cómo te llamas?"', preguntar_numero: 'edad = preguntar_numero "¿Cuántos años tienes?"', mayusculas: 'mostrar mayusculas("hola")', minusculas: 'mostrar minusculas("HOLA")', reemplazar: 'mostrar reemplazar("sol y sol", "sol", "mar")', separar: 'mostrar separar("a,b,c", ",")', unir: 'mostrar unir(["a", "b"], " y ")', recortar: 'mostrar recortar("murciélago", 1, 5)', limpiar_espacios: 'mostrar limpiar_espacios("  hola  ")', como_texto: 'mostrar como_texto(25)', como_numero: 'mostrar como_numero("25") + 1',
  redondear: 'mostrar redondear(3.14159, 2)', raiz: 'mostrar raiz(81)', absoluto: 'mostrar absoluto(-5)', azar: 'dado = azar(1, 6)', minimo: 'mostrar minimo([4, 2, 9])', maximo: 'mostrar maximo([4, 2, 9])', suma: 'mostrar suma([4, 2, 9])', promedio: 'mostrar promedio([12, 18, 15])', seno: 'mostrar seno(90)', coseno: 'mostrar coseno(60)',
  longitud: 'mostrar longitud([1, 2, 3])', ordenar_lista: 'mostrar ordenar_lista([3, 1, 2])', invertir: 'mostrar invertir([1, 2, 3])', mezclar: 'mostrar mezclar([1, 2, 3, 4])', elegir: 'mostrar elegir(["piedra", "papel", "tijera"])', numeros: 'mostrar numeros(1, 10)', filtrar: 'mostrar filtrar([1, 2, 3, 4], funcion(n) devolver n > 2 fin)', transformar: 'mostrar transformar([1, 2, 3], funcion(n) devolver n * 10 fin)', claves: 'mostrar claves({a: 1, b: 2})', posicion: 'mostrar posicion(["a", "b"], "b")',
  ventana: 'ventana "Mi app", "arena"', titulo: 'titulo "Mi programa"', subtitulo: 'subtitulo "Una parte"', texto: 'texto "Un párrafo"', boton: null, campo: 'dato = campo "Escribe aquí"', campo_numero: 'cantidad = campo_numero "Cantidad", 1', casilla: 'acepto = casilla "Estoy de acuerdo"', opciones: 'color = opciones "Color", ["rojo", "azul"]', imagen: 'imagen "https://lenguaje.capta.click/marca.svg", "La marca de Eñe"', enlace: 'enlace "Ver el proyecto", "https://github.com/oprbguitar/nuevo-lenguaje"', mostrar_tabla: 'mostrar_tabla [{fruta: "pera", precio: 2}, {fruta: "uva", precio: 5}]', grafico: 'grafico "barras", {lunes: 3, martes: 5, miercoles: 2}', limpiar: 'limpiar', aviso: 'aviso "¡Listo!"',
  lienzo: 'lienzo 400, 300, "cielo"', circulo: 'circulo 100, 100, 40, "rojo"', rectangulo: 'rectangulo 20, 20, 120, 60, "azul"', linea: 'linea 0, 0, 200, 150, "negro"', letrero: 'letrero 40, 40, "Hola", "negro"', borrar_lienzo: 'borrar_lienzo', avanzar: 'avanzar 80', retroceder: 'retroceder 40', girar: 'girar 90', ir_a: 'ir_a 200, 150', color_lapiz: 'color_lapiz "morado"', grosor_lapiz: 'grosor_lapiz 4', subir_lapiz: 'subir_lapiz', bajar_lapiz: 'bajar_lapiz',
  escena: 'escena "noche"', cubo: 'c = cubo 2, "rojo"', caja: 'k = caja 3, 1, 2, "azul"', esfera: 'e = esfera 1, "dorado"', cilindro: 'l = cilindro 1, 2, "verde"', cono: 'n = cono 1, 2, "naranja"', piramide: 'p = piramide 2, 2, "arena"', rosquilla: 'r = rosquilla 1, 0.3, "rosado"', piso: 'piso 12, "pasto"', mover: 'mover c, 2, 1, 0', rotar: 'rotar c, 0, 45, 0', escalar: 'escalar c, 1.5', camara: 'camara 6, 5, 8',
  esperar: 'esperar 1', fecha: 'mostrar fecha()', hora: 'mostrar hora()', pedir: 'datos = pedir "https://api.open-meteo.com/v1/forecast?latitude=-12.05&longitude=-77.04&current=temperature_2m"', a_json: 'mostrar a_json({a: 1})', de_json: 'mostrar de_json("[1, 2]")', leer_archivo: 'contenido = leer_archivo("notas.txt")', escribir_archivo: 'escribir_archivo("notas.txt", "Hola")',
};
/** [{ id, nombre, piezas: [{ codigo, dice }] }] */
export const piezas = en => Object.keys(CATEGORIAS).map(id => ({
  id, nombre: en ? CATEGORIAS_EN[id] : CATEGORIAS[id],
  piezas: [...(ESTRUCTURAS[id] ?? []).map(([codigo, es, ing, nombre]) => ({ codigo, dice: en ? ing : es, nombre })), ...Object.values(INCORPORADAS).filter(i => i.cat === id && ARGS[i.nombre]).map(i => ({ codigo: ARGS[i.nombre], dice: en ? ORDENES_EN[i.nombre] : i.desc }))],
}));
