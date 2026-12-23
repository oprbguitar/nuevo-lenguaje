// Lo que la IA necesita saber para escribir y explicar programas en Eñe.
import { INCORPORADAS, CATEGORIAS } from './palabras.js';

export function manualParaIA() {
  const ordenes = Object.keys(CATEGORIAS).map(c => `${CATEGORIAS[c]}: ${Object.values(INCORPORADAS).filter(i => i.cat === c).map(i => `${i.nombre}(${i.firma})`).join('; ')}`).join('\n');
  return `Eñe es un lenguaje de programación en español. Todo bloque termina con «fin». No hay punto y coma. Las listas empiezan en 1. Para comparar se usa «es», «no es», <, >, <=, >=, «contiene». El signo = solo guarda valores. Los textos van entre comillas dobles y aceptan {variables}. Los comentarios empiezan con #.

EJEMPLOS DE SINTAXIS
nombre = "Ana"
mostrar "Hola {nombre}"
edad = preguntar_numero("¿Cuántos años tienes?")
si edad >= 18
  mostrar "Mayor"
sino si edad > 12
  mostrar "Adolescente"
sino
  mostrar "Menor"
fin
repetir 3 veces
  mostrar "hola"
fin
para i desde 1 hasta 10 paso 2
  mostrar i
fin
para cada fruta en ["pera", "uva"]
  mostrar fruta
fin
mientras edad < 5
  sumar 1 a edad
fin
funcion doble(x)
  devolver x * 2
fin
lista = []
agregar 5 a lista
persona = {nombre: "Eva", edad: 8}
mostrar persona.nombre
molde Mascota(nombre, energia)
  funcion jugar()
    mi.energia = mi.energia - 10
  fin
fin
m = nuevo Mascota("Luna", 100)
m.jugar()
intentar
  mostrar lista[9]
si falla con problema
  mostrar problema
fin
# pantalla web
titulo "Contador"
n = 0
t = texto "0"
boton "Sumar" al pulsar
  sumar 1 a n
  cambiar t a "Van {n}"
fin
c = campo "Tu nombre"
al cambiar c
  mostrar c.valor
fin
panel resultados
fin
dentro de resultados
  texto "adentro"
fin
limpiar resultados
cada 1 segundos
  sumar 1 a n
fin
al presionar tecla "arriba"
  sumar 1 a n
fin
# base de datos
conectar base "tienda.db"
crear tabla productos con nombre texto, precio numero, activo logico
guardar en productos {nombre: "Pan", precio: 2, activo: verdadero}
baratos = buscar en productos donde precio < 5 y activo es verdadero ordenar por precio descendente limite 10
uno = buscar uno en productos donde nombre es "Pan"
total = contar en productos
actualizar productos donde nombre es "Pan" con {precio: 3}
borrar de productos donde id es 1
# 3D (y es hacia arriba)
escena "noche"
piso 12, "pasto"
c = cubo 2, "rojo"
mover c, 0, 1, 0
camara 6, 5, 8
cada cuadro
  rotar c, 0, 1, 0
fin
# inteligencia artificial
respuesta = consultar ia "Dame una idea"

ÓRDENES DISPONIBLES (no inventes otras)
${ordenes}
Propiedades de los elementos de pantalla: texto, valor, color, fondo, visible, activo, tamaño, ancho.
Propiedades de los objetos 3D: x, y, z, giro_x, giro_y, giro_z, escala, color, visible.
Colores por nombre: rojo, azul, verde, amarillo, naranja, morado, rosado, celeste, turquesa, marron, negro, blanco, gris, dorado, noche, cielo, pasto, arena; también "azul claro", "verde oscuro".
Los nombres y, o, no, es, en, mi, si no pueden ser variables.`;
}
export const TAREAS = {
  responder: 'Respondes dentro de un programa. Contesta en español, breve y en texto simple, sin formato.',
  crear: () => `${manualParaIA()}\n\nTAREA: escribe un programa en Eñe que haga lo que la persona pide. Responde solo con el código, sin explicaciones y sin marcas de formato. Agrega comentarios cortos en español que una niña o un niño pueda entender.`,
  explicar: () => `${manualParaIA()}\n\nTAREA: la persona está aprendiendo. Explica su programa o responde su duda en español claro y animoso, con frases cortas y sin formato especial. Si hay un error, di dónde está y cómo corregirlo. Compara con Python o JavaScript solo si ayuda.`,
};
export const limpiarCodigo = t => { const m = /```[^\n]*\n([\s\S]*?)```/.exec(t); return (m ? m[1] : t).trim() + '\n'; };
