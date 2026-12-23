// Las misiones: objetivos cortos que se comprueban solos.
// usa: tipos de nodo o nombres de órdenes que deben aparecer · salida: lo que debe mostrar la consola
export const RUTAS = [
  { nombre: 'Primeros nudos', misiones: [
    { id: 'saludo', titulo: 'Un saludo que te conoce', meta: 'Pregunta el nombre y salúdalo por ese nombre.',
      pasos: ['«preguntar» devuelve lo que la persona escribe. Guárdalo en una variable.', 'Dentro de un texto, {nombre} se cambia por su valor.'],
      inicial: '# Completa el saludo\nnombre = preguntar "¿Cómo te llamas?"\n', pista: 'mostrar "Hola, {nombre}"',
      criterios: [{ t: 'Pregunta algo', usa: 'preguntar' }, { t: 'Muestra un texto con una variable adentro', usa: 'interpola' }, { t: 'Se ejecuta sin errores', termina: true }] },
    { id: 'escalera', titulo: 'Una escalera de estrellas', meta: 'Dibuja 5 filas: la primera con una estrella y la última con cinco.',
      pasos: ['«para fila desde 1 hasta 5» cuenta por ti.', 'Junta estrellas con + dentro de un «repetir».'],
      inicial: 'para fila desde 1 hasta 5\n  estrellas = ""\n  # repite «fila» veces: agrega una estrella\n\n  mostrar estrellas\nfin\n', pista: 'repetir fila veces\n  estrellas = estrellas + "*"\nfin',
      criterios: [{ t: 'Usa «repetir»', usa: 'Repetir' }, { t: 'Muestra la escalera completa', salida: /^\*\n\*\*\n\*{3}\n\*{4}\n\*{5}$/m }] },
    { id: 'semaforo', titulo: 'Un semáforo que decide', meta: 'Según el color, muestra: Avanza, Cuidado o Alto.',
      pasos: ['«si … es …» compara.', '«sino si» prueba otra posibilidad y «sino» atrapa el resto.'],
      inicial: 'para cada luz en ["verde", "ambar", "rojo"]\n  si luz es "verde"\n    mostrar "Avanza"\n  fin\nfin\n', pista: 'sino si luz es "ambar"\n  mostrar "Cuidado"\nsino\n  mostrar "Alto"',
      criterios: [{ t: 'Usa «sino»', usa: 'sino' }, { t: 'Responde bien a los tres colores', salida: /^Avanza\nCuidado\nAlto$/m }] },
  ] },
  { nombre: 'Enseñar cosas nuevas', misiones: [
    { id: 'funcion', titulo: 'Inventa una orden', meta: 'Crea la función «descuento» que quite 10 % a un precio. Con 50 debe dar 45.',
      pasos: ['«funcion» le enseña una palabra nueva al lenguaje.', '«devolver» entrega el resultado.'],
      inicial: 'funcion descuento(precio)\n  devolver precio\nfin\n\nmostrar descuento(50)\n', pista: 'devolver precio * 0.9',
      criterios: [{ t: 'Define una función', usa: 'Funcion' }, { t: 'Muestra 45', salida: /^45$/m }] },
    { id: 'lista', titulo: 'La nota más alta', meta: 'Muestra la nota mayor y el promedio de la lista.',
      pasos: ['Una lista va entre corchetes.', '«maximo» y «promedio» trabajan con la lista completa.'],
      inicial: 'notas = [12, 18, 15]\n', pista: 'mostrar maximo(notas)\nmostrar promedio(notas)',
      criterios: [{ t: 'Muestra 18', salida: /(^|\D)18(\D|$)/ }, { t: 'Muestra el promedio, 15', salida: /(^|\D)15(\D|$)/ }] },
  ] },
  { nombre: 'Aplicaciones que se ven', misiones: [
    { id: 'contador', titulo: 'Un contador con botón', meta: 'Cada vez que se pulsa el botón, el número sube.',
      pasos: ['Lo que va después de «al pulsar» ocurre con cada clic.', '«cambiar … a …» actualiza lo que se ve.'],
      inicial: 'titulo "Contador"\ncuenta = 0\nnumero = texto "0"\n\nboton "Sumar" al pulsar\n  # suma 1 y cambia el texto\n\nfin\n', pista: 'sumar 1 a cuenta\ncambiar numero a cuenta',
      criterios: [{ t: 'Tiene un botón', usa: 'boton' }, { t: 'Suma dentro del botón', usa: 'Incrementar' }, { t: 'Cambia el texto', usa: 'Cambiar' }] },
    { id: 'grafico', titulo: 'Tus datos en un gráfico', meta: 'Muestra tus horas de estudio de la semana en un gráfico de barras.',
      pasos: ['Una ficha guarda datos con nombre: {lunes: 2, martes: 3}.', 'Prueba cambiar "barras" por "lineas" o "torta".'],
      inicial: 'horas = {lunes: 2, martes: 3}\n', pista: 'grafico "barras", horas, "Horas de estudio"',
      criterios: [{ t: 'Dibuja un gráfico', usa: 'grafico' }, { t: 'Se ejecuta sin errores', termina: true }] },
    { id: 'base', titulo: 'Una libreta que recuerda', meta: 'Crea una tabla, guarda dos filas y muestra solo una.',
      pasos: ['«crear tabla» define las columnas.', '«buscar en … donde …» filtra. Mira la pestaña SQL después de ejecutar.'],
      inicial: 'crear tabla libros con nombre texto, paginas numero\nguardar en libros {nombre: "Paco Yunque", paginas: 40}\n', pista: 'guardar en libros {nombre: "Los ríos profundos", paginas: 250}\nmostrar_tabla buscar en libros donde paginas > 100',
      criterios: [{ t: 'Guarda dos filas', usa: 'GuardarEn', veces: 2 }, { t: 'Busca con una condición', usa: 'donde' }, { t: 'Se ejecuta sin errores', termina: true }] },
  ] },
  { nombre: 'Mundos en movimiento', misiones: [
    { id: 'cubo', titulo: 'Tu primer mundo 3D', meta: 'Crea un cubo que gire sin parar.',
      pasos: ['«escena» abre el mundo.', '«cada cuadro» se repite muchas veces por segundo.'],
      inicial: 'escena "noche"\nc = cubo 2, "naranja"\n', pista: 'cada cuadro\n  rotar c, 1, 1, 0\nfin',
      criterios: [{ t: 'Crea una forma 3D', usa3d: true }, { t: 'Se anima', usa: 'Cada' }, { t: 'Gira', usa: 'rotar' }] },
    { id: 'torre', titulo: 'Una torre con un ciclo', meta: 'Apila 6 piezas usando un solo «para».',
      pasos: ['El contador también sirve para la altura.', '«mover» recibe el objeto y sus tres posiciones: x, y, z. La altura es y.'],
      inicial: 'escena "cielo"\ncamara 7, 7, 9\npiso 8, "pasto"\n', pista: 'para nivel desde 1 hasta 6\n  pieza = cubo 1, "coral"\n  mover pieza, 0, nivel - 0.5, 0\n  rotar pieza, 0, nivel * 12, 0\nfin',
      criterios: [{ t: 'Usa un ciclo «para»', usa: 'Para' }, { t: 'Mueve las piezas', usa: 'mover' }, { t: 'Se ejecuta sin errores', termina: true }] },
  ] },
];
export const MISIONES = RUTAS.flatMap(r => r.misiones);

/** Evalúa los criterios. `corrida` es { salida, termino } o null si todavía no se ejecuta. */
export function evaluar(mision, prog, corrida, recorrer) {
  const cuenta = {}; const suma = k => { cuenta[k] = (cuenta[k] ?? 0) + 1; }; let en3d = false;
  if (prog) recorrer(prog.ast, n => {
    suma(n.k); if (n.fn?.inc) { suma(n.fn.inc.nombre); if (n.fn.inc.t && !['escena', 'camara', 'piso'].includes(n.fn.inc.nombre)) en3d = true; }
    if (n.k === 'Texto' && n.partes.some(p => p.e)) suma('interpola'); if (n.k === 'Si' && n.sino) suma('sino'); if (n.k === 'Consulta' && n.donde) suma('donde');
  });
  return mision.criterios.map(c => ({ texto: c.t, listo: Boolean(c.usa ? (cuenta[c.usa] ?? 0) >= (c.veces ?? 1) : c.usa3d ? en3d : c.salida ? corrida?.termino && c.salida.test(corrida.salida.trim()) : corrida?.termino) }));
}
