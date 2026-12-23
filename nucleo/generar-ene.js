// Del árbol de vuelta a Eñe. Sirve para ordenar el código y para que los bloques se conviertan en texto.
const PRIO = { o: 1, y: 2, no: 3, '==': 4, '!=': 4, '<': 4, '>': 4, '<=': 4, '>=': 4, contiene: 4, 'no contiene': 4, '+': 5, '-': 5, '*': 6, '/': 6, mod: 6, menos: 7, '^': 8 };
const DICE = { '==': 'es', '!=': 'no es' };

const prio = e => (e.k === 'Binario' ? PRIO[e.op] : e.k === 'Unario' ? (e.op === '-' ? 7 : 3) : 9);
const conPar = (e, min) => (prio(e) < min ? `(${aExpresion(e)})` : aExpresion(e));

/** `suelta`: la orden puede escribirse sin paréntesis porque está sola en su línea. */
export function aExpresion(e, suelta = false) {
  switch (e.k) {
    case 'Numero': return String(e.v);
    case 'Texto': return `"${e.partes.map(p => (p.e ? `{${aExpresion(p.e)}}` : p.s.replace(/[\\"{]/g, '\\$&').replace(/\n/g, '\\n').replace(/\t/g, '\\t'))).join('')}"`;
    case 'Logico': return e.v ? 'verdadero' : 'falso';
    case 'Nada': return 'nada';
    case 'Mi': return 'mi';
    case 'Lista': return `[${e.items.map(e => aExpresion(e)).join(', ')}]`;
    case 'Ficha': return `{${e.pares.map(([k, v]) => `${/^[\p{L}_][\p{L}\p{N}_]*$/u.test(k) ? k : `"${k}"`}: ${aExpresion(v)}`).join(', ')}}`;
    case 'Nombre': return e.nombre;
    case 'Miembro': return `${conPar(e.obj, 9)}.${e.prop}`;
    case 'Indice': return `${conPar(e.obj, 9)}[${aExpresion(e.i)}]`;
    case 'Llamada':
      if (e.orden && suelta) return `${e.fn.nombre}${e.args.length ? ' ' + e.args.map(a => aExpresion(a)).join(', ') : ''}`;
      return `${conPar(e.fn, 9)}(${e.args.map(a => aExpresion(a)).join(', ')})`;
    case 'Nuevo': return `nuevo ${e.nombre}(${e.args.map(a => aExpresion(a)).join(', ')})`;
    case 'Unario': return e.op === '-' ? `-${conPar(e.a, 8)}` : `no ${conPar(e.a, 3)}`;
    case 'Binario': return `${conPar(e.a, PRIO[e.op] + (e.op === '^' ? 1 : 0))} ${DICE[e.op] ?? e.op} ${conPar(e.b, PRIO[e.op] + 1)}`;
    case 'Consulta': return `${e.tipo} ${e.uno ? 'uno ' : ''}en ${e.tabla}${e.donde ? ` donde ${aExpresion(e.donde)}` : ''}${e.orden ? ` ordenar por ${e.orden}${e.desc ? ' descendente' : ''}` : ''}${e.limite ? ` limite ${aExpresion(e.limite)}` : ''}`;
    case 'ConsultarIA': return `consultar ia ${aExpresion(e.pregunta)}`;
    case 'Anonima': return `funcion(${e.params.join(', ')}) ${e.cuerpo.map(n => aEne([n]).trim()).join(' ')} fin`;
  }
  return '?';
}

/** Texto de la primera línea de una instrucción y sus cuerpos: [texto, [[encabezado, cuerpo], …]] */
export function partes(n) {
  const x = aExpresion, args = n.args?.map(a => x(a)).join(', ');
  const ev = m => `al ${m.evento === 'presionar' ? 'presionar tecla' : m.evento}`;
  const conEvento = t => (n.manejador ? [`${t} ${ev(n.manejador)}`, [[null, n.manejador.cuerpo]]] : [t]);
  switch (n.k) {
    case 'Mostrar': return [`mostrar${args ? ' ' + args : ''}`];
    case 'Asignar': return conEvento(`${n.constante ? 'constante ' : n.crear ? 'crear ' : ''}${x(n.destino)} = ${x(n.valor, true)}`);
    case 'Expresion': return conEvento(x(n.expr, true));
    case 'Incrementar': return [`${n.signo === '+' ? 'sumar' : 'restar'} ${x(n.valor)} a ${x(n.destino)}`];
    case 'Si': return [`si ${x(n.ramas[0].cond)}`, [[null, n.ramas[0].cuerpo], ...n.ramas.slice(1).map(r => [`sino si ${x(r.cond)}`, r.cuerpo]), ...(n.sino ? [['sino', n.sino]] : [])]];
    case 'Repetir': return [`repetir ${x(n.veces)} veces`, [[null, n.cuerpo]]];
    case 'Mientras': return [`mientras ${x(n.cond)}`, [[null, n.cuerpo]]];
    case 'Para': return [`para ${n.var} desde ${x(n.desde)} hasta ${x(n.hasta)}${n.paso ? ` paso ${x(n.paso)}` : ''}`, [[null, n.cuerpo]]];
    case 'ParaCada': return [`para cada ${n.var} en ${x(n.lista)}`, [[null, n.cuerpo]]];
    case 'Cada': return [n.unidad === 'cuadro' ? 'cada cuadro' : `cada ${x(n.valor)} segundos`, [[null, n.cuerpo]]];
    case 'Funcion': return [`funcion ${n.nombre}(${n.params.join(', ')})`, [[null, n.cuerpo]]];
    case 'Molde': return [`molde ${n.nombre}(${n.params.join(', ')})`, [[null, n.metodos]]];
    case 'Devolver': return [`devolver${n.valor ? ' ' + x(n.valor) : ''}`];
    case 'Romper': return ['romper'];
    case 'Continuar': return ['continuar'];
    case 'Intentar': return ['intentar', [[null, n.cuerpo], [`si falla${n.error ? ` con ${n.error}` : ''}`, n.falla]]];
    case 'Evento': return [`${ev(n)} ${x(n.objetivo)}`, [[null, n.cuerpo]]];
    case 'Contenedor': return [`${n.clase}${n.nombre ? ' ' + n.nombre : ''}`, [[null, n.cuerpo]]];
    case 'Dentro': return [`dentro de ${x(n.objetivo)}`, [[null, n.cuerpo]]];
    case 'Agregar': return [`agregar ${x(n.valor)} a ${x(n.lista)}`];
    case 'Quitar': return [`quitar ${x(n.valor)} de ${x(n.lista)}`];
    case 'Cambiar': return [`cambiar ${x(n.destino)} a ${x(n.valor)}`];
    case 'Conectar': return [`conectar base ${x(n.ruta)}`];
    case 'CrearTabla': return [`crear tabla ${n.nombre} con ${n.columnas.map(c => c.join(' ')).join(', ')}`];
    case 'GuardarEn': return [`guardar en ${n.tabla} ${x(n.valor)}`];
    case 'Actualizar': return [`actualizar ${n.tabla} donde ${x(n.donde)} con ${x(n.valor)}`];
    case 'BorrarDe': return [`borrar de ${n.tabla} donde ${x(n.donde)}`];
    case 'Usar': return [`usar ${n.lenguaje === 'javascript' ? 'javascript ' : ''}"${n.ruta}"${n.alias ? ` como ${n.alias}` : ''}`];
    case 'Comentario': return [`# ${n.texto}`];
  }
  return ['?'];
}

export function aEne(cuerpo, nivel = 0) {
  const S = [], sangria = '  '.repeat(nivel);
  for (const n of cuerpo) {
    if (n.blanco && S.length) S.push('');
    if (n.k === 'Comentario' && n.alFinal && S.length) { S[S.length - 1] += `  # ${n.texto}`; continue; }
    if (n.k === 'Crudo') { S.push(`${sangria}codigo ${n.lenguaje}`, n.texto, `${sangria}fin codigo`); continue; }
    const [t, cuerpos] = partes(n);
    S.push(sangria + t);
    if (!cuerpos) continue;
    cuerpos.forEach(([enc, c]) => { if (enc) S.push(sangria + enc); const y = aEne(c, nivel + 1); if (y) S.push(y); });
    S.push(`${sangria}fin`);
  }
  return S.join('\n');
}
