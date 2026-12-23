// Paso 2 del viaje: las piezas se organizan en un árbol que representa las ideas del programa.
import { ErrorEne, RESERVADAS, INCORPORADAS, parecida } from './palabras.js';
import { cortar } from './lexico.js';

const TIPOS_COLUMNA = { texto: 'texto', numero: 'numero', logico: 'logico', fecha: 'texto' };
const EVENTOS = new Set(['pulsar', 'cambiar', 'escribir', 'presionar']);
const NO_ARGUMENTO = new Set(['veces', 'paso', 'segundos', 'segundo', 'con', 'donde', 'al', 'como', 'de', 'ordenar', 'limite']);
const INICIAN_VALOR = new Set(['verdadero', 'falso', 'nada', 'nuevo', 'mi', 'no', 'funcion']);

export function analizar(fuente) { return new Analizador(cortar(fuente)).programa(); }
export function analizarExpresion(texto, base) {
  const a = new Analizador(cortar(texto, base));
  a.saltar();
  if (a.es('eof')) throw new ErrorEne('Falta escribir un valor.', base?.lineaBase, base?.columnaBase, 'Por ejemplo: 10, "hola" o el nombre de una variable.');
  const e = a.expresion(); a.saltar();
  if (!a.es('eof')) a.inesperado();
  return e;
}

class Analizador {
  constructor(piezas) { this.p = piezas; this.k = 0; this.suelto = 0; }
  get t() { return this.p[this.k]; }
  sig(n = 1) { return this.p[Math.min(this.k + n, this.p.length - 1)]; }
  es(tipo, v) { return this.t.t === tipo && (v === undefined || this.t.v === v); }
  pal(...ns) { return this.t.t === 'id' && ns.includes(this.t.n); }
  op(v) { return this.es('op', v); }
  tomar() { return this.p[this.k++]; }
  si(cond) { if (cond) { this.k++; return true; } return false; }
  saltar() { while (this.es('nl') || this.es('com')) this.k++; }
  error(m, pista, t = this.t) { throw new ErrorEne(m, t.lin, t.col, pista); }
  nombrePieza(t = this.t) {
    return t.t === 'nl' ? 'el final de la línea' : t.t === 'eof' ? 'el final del programa' : t.t === 'txt' ? 'un texto' : `«${t.v}»`;
  }
  inesperado(esperaba) {
    const t = this.t;
    if (t.t === 'op' && t.v === '=') this.error('Aquí no va un signo =.', 'Para comparar usa «es» o ==. El signo = solo sirve para guardar un valor.');
    this.error(esperaba ? `Esperaba ${esperaba}, pero encontré ${this.nombrePieza()}.` : `No esperaba ${this.nombrePieza()} aquí.`,
      t.t === 'txt' ? 'Para juntar textos usa + o escribe "Hola {nombre}".' : '');
  }
  exigirOp(v, para) { if (!this.si(this.op(v))) this.inesperado(`«${v}»${para ? ` ${para}` : ''}`); }
  exigirPal(n, para) { if (!this.si(this.pal(n))) this.inesperado(`la palabra «${n}»${para ? ` ${para}` : ''}`); }
  identificador(para) {
    if (this.t.t !== 'id') this.inesperado(para);
    if (RESERVADAS.has(this.t.n)) this.error(`«${this.t.v}» es una palabra del lenguaje y no puede ser ${para}.`, `Usa otro nombre, por ejemplo ${this.t.v}_1.`);
    return this.tomar().v;
  }

  programa() { return { k: 'Programa', cuerpo: this.bloque(() => false, null) }; }

  /** Lee instrucciones hasta «fin» o hasta que `corta()` diga que terminó. */
  bloque(corta, abre) {
    const cuerpo = [];
    for (;;) {
      let nl = 0;
      while (this.es('nl')) { nl++; this.k++; }
      if (this.es('eof')) {
        if (abre) throw new ErrorEne(`El bloque «${abre.v}» que empieza aquí nunca se cierra.`, abre.lin, abre.col, 'Escribe «fin» en la línea donde debe terminar.');
        return cuerpo;
      }
      if (this.pal('fin')) { if (!abre) this.error('Hay un «fin» de más.', 'Bórralo, o revisa si falta abrir un bloque antes.'); return cuerpo; }
      if (corta()) return cuerpo;
      const ini = this.t, nodo = this.instruccion();
      Object.assign(nodo, { lin: ini.lin, i: ini.i, f: this.p[this.k - 1].f });
      if (nl > 1 && cuerpo.length) nodo.blanco = true;
      cuerpo.push(nodo);
      if (nodo.k === 'Comentario') continue;
      if (this.es('com')) { const c = this.tomar(); cuerpo.push({ k: 'Comentario', texto: c.v, alFinal: true, lin: c.lin, i: c.i, f: c.f }); continue; }
      if (!this.suelto && !this.es('nl') && !this.es('eof') && !this.pal('fin') && !corta()) this.trasInstruccion(nodo);
    }
  }
  trasInstruccion(nodo) {
    // «mostar "hola"» → sugerir «mostrar»
    if (nodo.k === 'Expresion' && nodo.expr.k === 'Nombre') {
      const s = parecida(nodo.expr.nombre, [...RESERVADAS, ...Object.keys(INCORPORADAS), 'guardar', 'buscar', 'actualizar', 'borrar', 'agregar', 'cambiar', 'sumar', 'panel', 'fila']);
      throw new ErrorEne(`No conozco la orden «${nodo.expr.nombre}».`, nodo.lin, nodo.expr.col, s ? `¿Quisiste decir «${s}»?` : 'Revisa cómo está escrita.');
    }
    this.inesperado();
  }
  cerrar() {
    this.exigirPal('fin');
    if (this.t.t === 'id' && !this.es('nl') && RESERVADAS.has(this.t.n) && !this.pal('fin', 'sino')) this.k++; // «fin si», «fin funcion»
  }
  cuerpoHastaFin(abre) { const c = this.bloque(() => false, abre); this.cerrar(); return c; }

  instruccion() {
    const t = this.t, s = this.sig();
    if (t.t === 'com') { this.k++; return { k: 'Comentario', texto: t.v }; }
    if (t.t === 'crudo') { this.k++; return { k: 'Crudo', lenguaje: t.lenguaje, texto: t.v }; }
    if (t.t !== 'id') { if (t.t === 'op' && !'([{'.includes(t.v)) this.inesperado('una orden'); return this.libre(); }
    if (s.t === 'op' && s.v === '=') {
      if (RESERVADAS.has(t.n)) this.error(`«${t.v}» es una palabra del lenguaje y no puede guardar valores.`, `Usa otro nombre, por ejemplo ${t.v}_1.`);
      return this.libre();
    }
    const m = Analizador.ORDENES[t.n];
    if (m) { const r = m.call(this, t, s); if (r) return r; }
    return this.libre();
  }

  /** Asignación o expresión suelta, con su posible «al pulsar … fin». */
  libre(extra = {}) {
    const ini = this.t;
    const expr = this.expresion(true);
    let nodo;
    if (this.op('=')) {
      if (!['Nombre', 'Miembro', 'Indice'].includes(expr.k)) this.error('A la izquierda del = debe ir un nombre.', 'Por ejemplo: puntos = 10');
      this.k++;
      if (this.es('nl')) this.error('Falta el valor después del =.', 'Por ejemplo: puntos = 10');
      nodo = { k: 'Asignar', destino: expr, valor: this.expresion(true), ...extra };
    } else nodo = { k: 'Expresion', expr };
    if (this.pal('al') && (nodo.valor ?? nodo.expr).k === 'Llamada') {
      this.k++;
      nodo.manejador = { evento: this.evento(), cuerpo: this.cuerpoHastaFin(ini) };
    }
    return nodo;
  }
  evento() {
    if (this.t.t !== 'id' || !EVENTOS.has(this.t.n)) this.inesperado('pulsar, cambiar, escribir o presionar tecla');
    return this.tomar().n;
  }

  // ---------- expresiones, de menor a mayor prioridad ----------
  expresion(orden = false) { return this.disyuncion(orden); }
  binario(sub, prueba, orden) {
    let a = sub(orden);
    for (;;) { const op = prueba(); if (!op) return a; a = { k: 'Binario', op, a, b: sub(false), lin: this.t.lin }; }
  }
  disyuncion(o) { return this.binario(x => this.conjuncion(x), () => (this.si(this.pal('o')) ? 'o' : null), o); }
  conjuncion(o) { return this.binario(x => this.negacion(x), () => (this.si(this.pal('y')) ? 'y' : null), o); }
  negacion(o) { return this.si(this.pal('no')) ? { k: 'Unario', op: 'no', a: this.negacion(false) } : this.comparacion(o); }
  comparacion(o) { return this.binario(x => this.adicion(x), () => this.comparador(), o); }
  comparador() {
    if (this.t.t === 'op' && ['==', '!=', '<', '>', '<=', '>='].includes(this.t.v)) return this.tomar().v;
    const niega = this.pal('no') && this.sig().t === 'id' && ['es', 'contiene'].includes(this.sig().n);
    if (niega) this.k++;
    if (this.si(this.pal('contiene'))) return niega ? 'no contiene' : 'contiene';
    if (!this.si(this.pal('es'))) return null;
    const s = this.sig();
    for (const [w, op, opIgual, op_, opIgual_] of [['mayor', '>', '>=', '<=', '<'], ['menor', '<', '<=', '>=', '>']]) {
      if (!this.pal(w)) continue;
      if (s.t === 'id' && s.n === 'que') { this.k += 2; return niega ? op_ : op; }
      if (s.t === 'id' && s.v === 'o' && this.sig(2).n === 'igual') { this.k += 3; this.si(this.pal('que', 'a')); return niega ? opIgual_ : opIgual; }
    }
    if (this.pal('igual') && s.n === 'a') { this.k += 2; return niega ? '!=' : '=='; }
    if (this.pal('distinto') && s.n === 'de') { this.k += 2; return niega ? '==' : '!='; }
    return niega ? '!=' : '==';
  }
  adicion(o) { return this.binario(x => this.producto(x), () => (this.op('+') || this.op('-') ? this.tomar().v : null), o); }
  producto(o) {
    return this.binario(x => this.unario(x), () => {
      if (this.op('*') || this.op('/')) return this.tomar().v;
      if (this.op('%') || this.pal('mod')) { this.k++; return 'mod'; }
      return null;
    }, o);
  }
  unario(o) { return this.si(this.op('-')) ? { k: 'Unario', op: '-', a: this.unario(false) } : this.potencia(o); }
  potencia(o) {
    const a = this.sufijos(this.primario(o));
    return this.si(this.op('^')) ? { k: 'Binario', op: '^', a, b: this.unario(false) } : a;
  }
  sufijos(e) {
    for (;;) {
      const t = this.t;
      if (this.op('.')) {
        this.k++;
        if (this.t.t !== 'id') this.inesperado('el nombre de un dato');
        const prop = this.tomar().v;
        e = { k: 'Miembro', obj: e, prop, lin: t.lin };
      } else if (this.op('(') && !t.esp) e = { k: 'Llamada', fn: e, args: this.argumentos(), lin: t.lin };
      else if (this.op('[') && !t.esp) { this.k++; const i = this.expresion(); this.exigirOp(']'); e = { k: 'Indice', obj: e, i, lin: t.lin }; }
      else return e;
    }
  }
  argumentos() {
    this.exigirOp('(');
    const args = [];
    while (!this.op(')')) { args.push(this.expresion()); if (!this.si(this.op(','))) break; }
    this.exigirOp(')', 'para cerrar el paréntesis');
    return args;
  }
  /** ¿Lo que sigue puede ser el valor de una orden sin paréntesis? («texto "hola"», «avanzar -50») */
  empiezaValor(t, orden) {
    if (t.t === 'num' || t.t === 'txt') return true;
    if (t.t === 'op') return (('([{'.includes(t.v)) && t.esp) || (t.v === '-' && t.esp && !this.sig().esp);
    if (t.t !== 'id') return false;
    if (t.n === 'no') return !['es', 'contiene'].includes(this.sig().n);
    if (INICIAN_VALOR.has(t.n)) return true;
    return !RESERVADAS.has(t.n) && !NO_ARGUMENTO.has(t.n) && (orden || t.n !== 'a');
  }
  primario(orden) {
    const t = this.t;
    if (t.t === 'num') { this.k++; return { k: 'Numero', v: t.v }; }
    if (t.t === 'txt') {
      this.k++;
      return { k: 'Texto', partes: t.v.map(p => (p.e === undefined ? p : { e: analizarExpresion(p.e, { lineaBase: p.lin, columnaBase: p.col }) })) };
    }
    if (this.si(this.op('('))) { const e = this.expresion(); this.exigirOp(')', 'para cerrar el paréntesis'); return e; }
    if (this.si(this.op('['))) {
      const items = [];
      while (!this.op(']')) { items.push(this.expresion()); if (!this.si(this.op(','))) break; }
      this.exigirOp(']', 'para cerrar la lista');
      return { k: 'Lista', items };
    }
    if (this.si(this.op('{'))) {
      const pares = [];
      while (!this.op('}')) {
        let clave;
        if (this.es('txt')) clave = this.tomar().v.map(p => p.s ?? '').join('');
        else if (this.t.t === 'id') clave = this.tomar().v;
        else this.inesperado('el nombre de un dato');
        this.exigirOp(':', 'entre el nombre y el valor');
        pares.push([clave, this.expresion()]);
        if (!this.si(this.op(','))) break;
      }
      this.exigirOp('}', 'para cerrar la ficha');
      return { k: 'Ficha', pares };
    }
    if (t.t !== 'id') this.inesperado('un valor');
    const s = this.sig();
    if (t.n === 'verdadero' || t.n === 'falso') { this.k++; return { k: 'Logico', v: t.n === 'verdadero' }; }
    if (t.n === 'nada') { this.k++; return { k: 'Nada' }; }
    if (t.n === 'mi') { this.k++; return { k: 'Mi' }; }
    if (t.n === 'nuevo') { this.k++; const nombre = this.identificador('el nombre del molde'); return { k: 'Nuevo', nombre, args: this.op('(') ? this.argumentos() : [], lin: t.lin }; }
    if (t.n === 'funcion' && s.v === '(') {
      this.k++; const params = this.parametros();
      this.suelto++; const cuerpo = this.cuerpoHastaFin(t); this.suelto--;
      return { k: 'Anonima', params, cuerpo };
    }
    if (t.n === 'consultar' && s.n === 'ia') { this.k += 2; return { k: 'ConsultarIA', pregunta: this.expresion(), lin: t.lin }; }
    if ((t.n === 'buscar' || t.n === 'contar') && (s.n === 'en' || (s.n === 'uno' && this.sig(2).n === 'en'))) return this.consulta(t.n);
    if (RESERVADAS.has(t.n)) this.inesperado('un valor');
    this.k++;
    const inc = INCORPORADAS[t.n];
    if (inc && this.empiezaValor(this.t, orden)) {
      const args = [this.expresion()];
      while (this.si(this.op(','))) args.push(this.expresion());
      if (t.n === 'esperar') this.si(this.pal('segundos', 'segundo'));
      return { k: 'Llamada', fn: { k: 'Nombre', nombre: t.v, lin: t.lin, col: t.col }, args, orden: true, lin: t.lin };
    }
    const nombre = { k: 'Nombre', nombre: t.v, lin: t.lin, col: t.col };
    if (orden && inc && (this.es('nl') || this.es('eof') || this.es('com') || this.pal('al', 'fin'))) return { k: 'Llamada', fn: nombre, args: [], orden: true, lin: t.lin, suelta: true };
    return nombre;
  }
  parametros() {
    const ps = [];
    this.exigirOp('(', 'después del nombre');
    while (!this.op(')')) { ps.push(this.identificador('el nombre de un dato')); if (!this.si(this.op(','))) break; }
    this.exigirOp(')', 'para cerrar los datos de la función');
    return ps;
  }
  consulta(tipo) {
    const lin = this.tomar().lin, uno = this.si(this.pal('uno'));
    this.exigirPal('en');
    const q = { k: 'Consulta', tipo, uno, tabla: this.identificador('el nombre de la tabla'), lin };
    if (this.si(this.pal('donde'))) q.donde = this.expresion();
    if (this.pal('ordenar')) {
      this.k++; this.exigirPal('por'); q.orden = this.identificador('el nombre de una columna');
      if (this.si(this.pal('descendente'))) q.desc = true; else this.si(this.pal('ascendente'));
    }
    if (this.si(this.pal('limite'))) q.limite = this.expresion();
    return q;
  }
}

const O = Analizador.ORDENES = {
  mostrar() { this.k++; const args = []; if (!this.es('nl') && !this.es('eof') && !this.es('com')) do args.push(this.expresion()); while (this.si(this.op(','))); return { k: 'Mostrar', args }; },
  crear(t, s) {
    this.k++;
    if (s.n === 'tabla' && this.sig().t === 'id') {
      this.k++; const nombre = this.identificador('el nombre de la tabla'), columnas = [];
      this.exigirPal('con', 'y las columnas');
      do {
        const col = this.identificador('el nombre de una columna');
        const tipo = this.t.t === 'id' && TIPOS_COLUMNA[this.t.n];
        if (!tipo) this.inesperado('el tipo de la columna: texto, numero, logico o fecha');
        this.k++; columnas.push([col, tipo]);
      } while (this.si(this.op(',')) && (this.saltar(), true));
      return { k: 'CrearTabla', nombre, columnas };
    }
    if (this.sig().v !== '=') { this.k++; this.inesperado('un signo = y su valor'); }
    return this.libre({ crear: true });
  },
  constante() { this.k++; if (this.sig().v !== '=') { this.identificador('el nombre de la constante'); this.inesperado('un signo = y su valor'); } return this.libre({ crear: true, constante: true }); },
  si(t) {
    const ramas = []; let sino = null;
    const corta = () => this.pal('sino');
    this.k++;
    for (;;) {
      if (this.es('nl')) this.error('Falta la condición después de «si».', 'Por ejemplo: si puntos > 10');
      const cond = this.expresion(); this.si(this.pal('entonces'));
      if (this.op('=')) this.inesperado();
      ramas.push({ cond, cuerpo: this.bloque(corta, t) });
      if (!this.si(this.pal('sino'))) break;
      if (this.si(this.pal('si'))) continue;
      sino = this.bloque(() => { if (this.pal('sino')) this.error('Ya hay un «sino» en este bloque.'); return false; }, t);
      break;
    }
    this.cerrar();
    return { k: 'Si', ramas, sino };
  },
  repetir(t) { this.k++; const veces = this.expresion(); this.exigirPal('veces'); return { k: 'Repetir', veces, cuerpo: this.cuerpoHastaFin(t) }; },
  mientras(t) { this.k++; const cond = this.expresion(); this.si(this.pal('hacer')); return { k: 'Mientras', cond, cuerpo: this.cuerpoHastaFin(t) }; },
  para(t) {
    this.k++;
    if (this.si(this.pal('cada'))) {
      const v = this.identificador('el nombre para cada elemento'); this.exigirPal('en'); const lista = this.expresion(); this.si(this.pal('hacer'));
      return { k: 'ParaCada', var: v, lista, cuerpo: this.cuerpoHastaFin(t) };
    }
    const v = this.identificador('el nombre del contador');
    this.exigirPal('desde'); const desde = this.expresion(); this.exigirPal('hasta'); const hasta = this.expresion();
    const paso = this.si(this.pal('paso')) ? this.expresion() : null; this.si(this.pal('hacer'));
    return { k: 'Para', var: v, desde, hasta, paso, cuerpo: this.cuerpoHastaFin(t) };
  },
  cada(t) {
    this.k++;
    if (this.si(this.pal('cuadro'))) return { k: 'Cada', unidad: 'cuadro', cuerpo: this.cuerpoHastaFin(t) };
    const valor = this.expresion();
    if (!this.si(this.pal('segundos', 'segundo'))) this.inesperado('la palabra «segundos» o «cuadro»');
    return { k: 'Cada', unidad: 'segundos', valor, cuerpo: this.cuerpoHastaFin(t) };
  },
  funcion(t, s) {
    if (s.v === '(') return null;
    this.k++; const nombre = this.identificador('el nombre de la función'), params = this.op('(') ? this.parametros() : [];
    return { k: 'Funcion', nombre, params, cuerpo: this.cuerpoHastaFin(t) };
  },
  molde(t) {
    this.k++; const nombre = this.identificador('el nombre del molde'), params = this.op('(') ? this.parametros() : [];
    const metodos = this.cuerpoHastaFin(t);
    const raro = metodos.find(m => m.k !== 'Funcion' && m.k !== 'Comentario');
    if (raro) throw new ErrorEne('Dentro de un molde solo van funciones.', raro.lin, 1, 'Los datos del molde se escriben entre paréntesis: molde Mascota(nombre, edad)');
    return { k: 'Molde', nombre, params, metodos };
  },
  devolver() { this.k++; return { k: 'Devolver', valor: this.es('nl') || this.es('com') || this.pal('fin') ? null : this.expresion() }; },
  romper() { this.k++; return { k: 'Romper' }; },
  continuar() { this.k++; return { k: 'Continuar' }; },
  intentar(t) {
    this.k++;
    const falla = () => this.pal('si') && this.sig().n === 'falla';
    const cuerpo = this.bloque(falla, t);
    if (!falla()) this.error('A «intentar» le falta la parte «si falla».', 'Escribe «si falla con problema» antes del «fin».');
    this.k += 2;
    const error = this.si(this.pal('con')) ? this.identificador('el nombre del problema') : null;
    return { k: 'Intentar', cuerpo, error, falla: this.cuerpoHastaFin(t) };
  },
  al(t, s) {
    if (s.t !== 'id' || !EVENTOS.has(s.n)) return null;
    this.k++; const evento = this.evento();
    if (evento === 'presionar') this.exigirPal('tecla');
    return { k: 'Evento', evento, objetivo: this.expresion(), cuerpo: this.cuerpoHastaFin(t) };
  },
  dentro(t, s) { if (s.n !== 'de') return null; this.k += 2; return { k: 'Dentro', objetivo: this.expresion(), cuerpo: this.cuerpoHastaFin(t) }; },
  sumar(t) { return this.incremento(t, '+', 'a'); },
  restar(t) { return this.incremento(t, '-', 'a'); },
  agregar(t, s) { if (s.v === '(') return null; this.k++; const valor = this.expresion(); this.exigirPal('a', 'y el nombre de la lista'); return { k: 'Agregar', valor, lista: this.expresion() }; },
  quitar(t, s) { if (s.v === '(') return null; this.k++; const valor = this.expresion(); this.exigirPal('de', 'y el nombre de la lista'); return { k: 'Quitar', valor, lista: this.expresion() }; },
  cambiar(t, s) { if (s.v === '(') return null; this.k++; const destino = this.expresion(); this.exigirPal('a', 'y el nuevo valor'); return { k: 'Cambiar', destino, valor: this.expresion() }; },
  conectar(t, s) { if (s.n !== 'base') return null; this.k += 2; return { k: 'Conectar', ruta: this.expresion() }; },
  guardar(t, s) { if (s.n !== 'en') return null; this.k += 2; return { k: 'GuardarEn', tabla: this.identificador('el nombre de la tabla'), valor: this.expresion() }; },
  actualizar(t, s) {
    if (s.t !== 'id') return null;
    this.k++; const tabla = this.identificador('el nombre de la tabla');
    this.exigirPal('donde', 'para saber qué filas cambiar'); const donde = this.expresion(); this.exigirPal('con', 'y los datos nuevos');
    return { k: 'Actualizar', tabla, donde, valor: this.expresion() };
  },
  borrar(t, s) {
    if (s.n !== 'de') return null;
    this.k += 2; const tabla = this.identificador('el nombre de la tabla');
    this.exigirPal('donde', 'para saber qué filas borrar'); return { k: 'BorrarDe', tabla, donde: this.expresion() };
  },
  usar(t, s) {
    if (s.t !== 'txt' && s.n !== 'javascript') return null;
    this.k++; const js = this.si(this.pal('javascript'));
    if (!this.es('txt')) this.inesperado('la ruta del archivo entre comillas');
    const ruta = this.tomar().v.map(p => p.s ?? '').join('');
    let alias = null;
    if (js) { this.exigirPal('como', 'y un nombre'); alias = this.identificador('el nombre del módulo'); }
    return { k: 'Usar', ruta, alias, lenguaje: js ? 'javascript' : 'ene' };
  },
};
for (const clase of ['panel', 'fila', 'columna']) {
  O[clase] = function (t, s) {
    if (s.t !== 'nl' && s.t !== 'com' && s.t !== 'id') return null;
    this.k++;
    const nombre = this.t.t === 'id' ? this.identificador('el nombre del panel') : null;
    return { k: 'Contenedor', clase, nombre, cuerpo: this.cuerpoHastaFin(t) };
  };
}
Analizador.prototype.incremento = function (t, signo, prep) {
  if (this.sig().v === '(' && !this.sig().esp) return null;
  this.k++; const valor = this.expresion(); this.exigirPal(prep, 'y el nombre de la variable');
  const destino = this.expresion();
  if (!['Nombre', 'Miembro', 'Indice'].includes(destino.k)) this.error('Solo se puede sumar a una variable.', 'Por ejemplo: sumar 1 a puntos', t);
  return { k: 'Incrementar', signo, valor, destino };
};
