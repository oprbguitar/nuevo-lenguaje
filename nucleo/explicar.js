// Cuenta el programa en palabras, línea por línea. No usa IA: sale directo del árbol.
import { aExpresion } from './generar-ene.js';

const OPS = { '+': 'más', '-': 'menos', '*': 'por', '/': 'entre', mod: 'residuo de dividir entre', '^': 'elevado a', '==': 'es igual a', '!=': 'es distinto de', '<': 'es menor que', '>': 'es mayor que', '<=': 'es menor o igual que', '>=': 'es mayor o igual que', y: 'y además', o: 'o bien', contiene: 'contiene', 'no contiene': 'no contiene' };
const cuantos = (n, uno, varios) => `${n} ${n === 1 ? uno : varios}`;

export function decir(e) {
  switch (e.k) {
    case 'Texto': return e.partes.length === 1 && !e.partes[0].e ? `el texto "${e.partes[0].s}"` : `el texto ${aExpresion(e)}`;
    case 'Nombre': return `«${e.nombre}»`;
    case 'Miembro': return `${e.prop} de ${decir(e.obj)}`;
    case 'Indice': return `el elemento ${decir(e.i)} de ${decir(e.obj)}`;
    case 'Lista': return e.items.length ? `una lista con ${cuantos(e.items.length, 'elemento', 'elementos')}` : 'una lista vacía';
    case 'Ficha': return `una ficha con ${e.pares.map(p => p[0]).join(', ') || 'nada'}`;
    case 'Unario': return e.op === '-' ? `menos ${decir(e.a)}` : `no se cumple que ${decir(e.a)}`;
    case 'Binario': return `${decir(e.a)} ${OPS[e.op]} ${decir(e.b)}`;
    case 'Nuevo': return `un nuevo ${e.nombre}`;
    case 'Mi': return 'este objeto';
    case 'Consulta': return `${e.tipo === 'contar' ? 'la cantidad de filas' : e.uno ? 'la primera fila' : 'las filas'} de la tabla «${e.tabla}»${e.donde ? ` donde ${decir(e.donde)}` : ''}${e.orden ? `, ordenadas por ${e.orden}${e.desc ? ' de mayor a menor' : ''}` : ''}${e.limite ? `, máximo ${decir(e.limite)}` : ''}`;
    case 'ConsultarIA': return `lo que responda la inteligencia artificial a ${decir(e.pregunta)}`;
    case 'Llamada': return e.fn.inc ? `el resultado de ${e.fn.inc.nombre}${e.args.length ? ` con ${e.args.map(decir).join(' y ')}` : ''}` : `el resultado de ${e.fn.k === 'Nombre' ? `«${e.fn.nombre}»` : decir(e.fn)}${e.args.length ? ` usando ${e.args.map(decir).join(' y ')}` : ''}`;
    case 'Anonima': return 'una función sin nombre';
    default: return aExpresion(e);
  }
}
const EV = { pulsar: 'pulsen', cambiar: 'cambien', escribir: 'escriban en', presionar: 'presionen la tecla' };

export function explicar(ast) {
  const S = [], vistos = new Set();
  const ir = (c, nivel) => c.forEach(n => {
    const D = (t, lin = n.lin) => S.push({ lin, nivel, texto: t }), dentro = b => ir(b, nivel + 1);
    const crear = l => `${l.fn.inc.desc.replace(/\.$/, '')}${l.args.length ? ` (${l.args.map(a => aExpresion(a)).join(', ')})` : ''}`;
    switch (n.k) {
      case 'Comentario': return;
      case 'Mostrar': D(`Muestra ${n.args.map(decir).join(' y ')}.`); break;
      case 'Asignar': {
        const d = decir(n.destino), nueva = n.destino.k === 'Nombre' && !vistos.has(n.destino.nombre); vistos.add(n.destino.nombre);
        D(n.valor.k === 'Llamada' && n.valor.fn.inc?.p ? `Crea ${d}. ${crear(n.valor)}.` : `${nueva ? 'Crea' : 'Cambia'} ${d}: ahora vale ${decir(n.valor)}.`); break;
      }
      case 'Expresion': D(n.expr.k === 'Llamada' ? (n.expr.fn.inc ? `${crear(n.expr)}.` : `Ejecuta ${n.expr.fn.k === 'Nombre' ? `«${n.expr.fn.nombre}»` : decir(n.expr.fn)}${n.expr.args.length ? ` con ${n.expr.args.map(decir).join(' y ')}` : ''}.`) : `Calcula ${decir(n.expr)}.`); break;
      case 'Incrementar': D(`${n.signo === '+' ? 'Suma' : 'Resta'} ${decir(n.valor)} a ${decir(n.destino)}.`); break;
      case 'Si': n.ramas.forEach((r, k) => { D(`${k ? 'Si no, pero' : 'Solo si'} ${decir(r.cond)}:`); dentro(r.cuerpo); }); if (n.sino) { D('En cualquier otro caso:'); dentro(n.sino); } break;
      case 'Repetir': D(`Repite ${decir(n.veces)} veces:`); dentro(n.cuerpo); break;
      case 'Mientras': D(`Mientras ${decir(n.cond)}, repite:`); dentro(n.cuerpo); break;
      case 'Para': D(`Cuenta con «${n.var}» desde ${decir(n.desde)} hasta ${decir(n.hasta)}${n.paso ? `, de ${decir(n.paso)} en ${decir(n.paso)}` : ''}, y en cada vuelta:`); dentro(n.cuerpo); break;
      case 'ParaCada': D(`Toma uno por uno los elementos de ${decir(n.lista)}, lo llama «${n.var}», y:`); dentro(n.cuerpo); break;
      case 'Cada': D(n.unidad === 'cuadro' ? 'Muchas veces por segundo, para animar:' : `Cada ${decir(n.valor)} segundos:`); dentro(n.cuerpo); break;
      case 'Funcion': D(`Enseña una orden nueva, «${n.nombre}»${n.params.length ? `, que recibe ${n.params.join(' y ')}` : ''}:`); dentro(n.cuerpo); break;
      case 'Molde': D(`Define el molde «${n.nombre}»${n.params.length ? `, con ${n.params.join(', ')}` : ''}. Sirve para crear muchos iguales:`); dentro(n.metodos); break;
      case 'Devolver': D(n.valor ? `Entrega como resultado ${decir(n.valor)}.` : 'Termina la función.'); break;
      case 'Romper': D('Sale del ciclo.'); break;
      case 'Continuar': D('Pasa a la siguiente vuelta.'); break;
      case 'Intentar': D('Intenta hacer esto:'); dentro(n.cuerpo); D('Si algo falla:'); dentro(n.falla); break;
      case 'Evento': D(`Cuando ${EV[n.evento]} ${decir(n.objetivo)}:`); dentro(n.cuerpo); break;
      case 'Contenedor': D(`Agrupa en ${{ panel: 'un panel', fila: 'una fila', columna: 'una columna' }[n.clase]}:`); dentro(n.cuerpo); break;
      case 'Dentro': D(`Dentro de ${decir(n.objetivo)}:`); dentro(n.cuerpo); break;
      case 'Agregar': D(`Agrega ${decir(n.valor)} a ${decir(n.lista)}.`); break;
      case 'Quitar': D(`Quita ${decir(n.valor)} de ${decir(n.lista)}.`); break;
      case 'Cambiar': D(`Cambia lo que muestra ${decir(n.destino)} por ${decir(n.valor)}.`); break;
      case 'Conectar': D(`Se conecta a la base de datos ${aExpresion(n.ruta)}.`); break;
      case 'CrearTabla': D(`Prepara la tabla «${n.nombre}» con las columnas ${n.columnas.map(c => c[0]).join(', ')}.`); break;
      case 'GuardarEn': D(`Guarda en la tabla «${n.tabla}» ${decir(n.valor)}.`); break;
      case 'Actualizar': D(`En «${n.tabla}», donde ${decir(n.donde)}, cambia los datos por ${decir(n.valor)}.`); break;
      case 'BorrarDe': D(`Borra de «${n.tabla}» las filas donde ${decir(n.donde)}.`); break;
      case 'Crudo': D(`Usa un trozo escrito en ${n.lenguaje === 'python' ? 'Python' : 'JavaScript'}.`); break;
      case 'Usar': D(`Trae lo que hay en ${n.ruta}.`); break;
    }
    if (n.manejador) { S.push({ lin: n.lin, nivel: nivel + 1, texto: `Cuando lo ${EV[n.manejador.evento]}:` }); ir(n.manejador.cuerpo, nivel + 2); }
  });
  ir(ast.cuerpo, 0);
  return S;
}
