import test from 'node:test';
import assert from 'node:assert/strict';
import { compilar } from '../nucleo/compilar.js';
import { ErrorEne } from '../nucleo/palabras.js';
import { ejecutar, python, correrPython } from './ayuda.mjs';

const da = (nombre, fuente, esperado, o) => test(nombre, async () => { const r = await ejecutar(fuente, o); assert.equal(r.error, null, r.error?.completo?.()); assert.deepEqual(r.salida, esperado); });
da('variables e interpolación', 'n = "Ana"\nedad = 9\nmostrar "{n} tendrá {edad + 1}"', ['Ana tendrá 10']);
da('tildes opcionales', 'función doble(x)\n devolver x * 2\nfin\nmostrar doble(4)', ['8']);
da('decidir', 'para cada n en [5, 12, 20]\n si n >= 18\n mostrar "mayor"\n sino si n > 10\n mostrar "medio"\n sino\n mostrar "menor"\n fin\nfin', ['menor', 'medio', 'mayor']);
da('contar hacia atrás', 'para i desde 3 hasta 1 paso -1\n mostrar i\nfin', ['3', '2', '1']);
da('mientras, romper y continuar', 'i = 0\nmientras verdadero\n sumar 1 a i\n si i es 2\n continuar\n fin\n si i > 4\n romper\n fin\n mostrar i\nfin', ['1', '3', '4']);
da('las listas empiezan en 1', 'l = ["a", "b"]\nagregar "c" a l\nmostrar l[1], l[3]\nquitar "a" de l\nmostrar longitud(l)', ['a c', '2']);
da('moldes', 'molde Gato(nombre, vidas)\n funcion caer()\n mi.vidas = mi.vidas - 1\n fin\nfin\ng = nuevo Gato("Michi", 7)\ng.caer()\nmostrar g.nombre, g.vidas', ['Michi 6']);
da('intentar y si falla', 'intentar\n l = [1]\n mostrar l[5]\nsi falla con p\n mostrar "atrapado"\nfin', ['atrapado']);
da('preguntar', 'n = preguntar "¿Nombre?"\nmostrar "Hola {n}"', ['Hola Rosa'], { respuestas: ['Rosa'] });
da('consultar ia', 'mostrar consultar ia "hola"', ['eco: hola']);
da('código JavaScript adentro', 'a = 2\ncodigo javascript\n mostrar(a * 21)\nfin codigo', ['42']);

const falla = (nombre, fuente, linea, patron) => test(`error: ${nombre}`, () => assert.throws(() => compilar(fuente), e => { assert(e instanceof ErrorEne); assert.equal(e.linea, linea); assert.match(`${e.message} ${e.pista}`, patron); return true; }));
falla('orden mal escrita', 'x = 1\nmostar x', 2, /mostrar/);
falla('falta fin', 'si 1 > 0\n mostrar 1', 1, /fin/);
falla('variable inexistente', 'puntos = 1\nmostrar punto', 2, /puntos/);
test('error al ejecutar: indica la línea', async () => { const r = await ejecutar('l = [1]\n\nmostrar l[9]'); assert.equal(r.error.linea, 3); });

const LARGO = 'funcion fib(n)\n  si n < 2\n    devolver n\n  fin\n  devolver fib(n - 1) + fib(n - 2)\nfin\n\n# datos\nnotas = {Ana: 17, Beto: 9.5}\npara cada k en notas\n  mostrar "{k}: {notas[k]}"\nfin\nmostrar fib(12), 7 mod 3, 1 / 4, verdadero y no falso, "ñ" + 1\nmostrar ordenar_lista([3, 1, 2]), promedio([1, 2]), redondear(2.345, 1)\n';
test('Python muestra lo mismo que JavaScript', { skip: !python && 'Python no está instalado' }, async () => {
  const js = await ejecutar(LARGO), py = correrPython(compilar(LARGO).python().completo); assert.equal(js.error, null); assert.equal(py.status, 0, py.stderr);
  assert.deepEqual(py.stdout.replace(/\r/g, '').trimEnd().split('\n'), js.salida);
});
test('ordenar el código no cambia el programa y es estable', async () => {
  const uno = compilar(LARGO).ordenado(), dos = compilar(uno).ordenado(); assert.equal(uno, dos); assert.deepEqual((await ejecutar(uno)).salida, (await ejecutar(LARGO)).salida);
});
test('WebAssembly calcula lo mismo', async () => {
  const m = compilar('funcion fib(n)\n si n < 2\n devolver n\n fin\n devolver fib(n - 1) + fib(n - 2)\nfin\nmostrar fib(5)').maquina(), { instance } = await WebAssembly.instantiate(m.bytes); assert.equal(instance.exports.fib(15), 610);
});
