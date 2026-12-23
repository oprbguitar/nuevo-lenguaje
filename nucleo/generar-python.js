// Paso 4b del viaje: del árbol a Python. Solo se agregan las ayudas que el programa usa de verdad.
import { tipoDe, recorrer } from './semantica.js';
import { ErrorEne } from './palabras.js';
import { TIPOS_SQL } from './datos.js';

const PROHIBIDAS = new Set(`False None True and as assert async await break class continue def del elif else except finally for from global if import in is lambda nonlocal not or pass raise return try while with yield
print input len str int float list dict range sum abs max min sorted round type open math random time json sqlite3 datetime urllib Ficha self`.split(/\s+/));

const DIRECTAS = {
  longitud: a => `len(${a[0]})`, mayusculas: a => `${a[0]}.upper()`, minusculas: a => `${a[0]}.lower()`, limpiar_espacios: a => `${a[0]}.strip()`,
  raiz: a => `math.sqrt(${a[0]})`, absoluto: a => `abs(${a[0]})`, seno: a => `math.sin(math.radians(${a[0]}))`, coseno: a => `math.cos(math.radians(${a[0]}))`,
  esperar: a => `time.sleep(${a[0]})`, preguntar: a => `input(${a[0] ?? '""'} + " ")`, invertir: a => `list(reversed(${a[0]}))`, elegir: a => `random.choice(${a[0]})`,
  azar: a => `random.randint(${a.length > 1 ? a.join(', ') : `1, ${a[0]}`})`, claves: a => `list(${a[0]}.keys())`, numeros: a => `ene_rango(${a.join(', ')})`,
  separar: a => `${a[0]}.split(${a[1] ?? '" "'})`, fecha: () => 'datetime.datetime.now().strftime("%d/%m/%Y")', hora: () => 'datetime.datetime.now().strftime("%H:%M:%S")',
};
const AYUDAS = {
  Ficha: `class Ficha(dict):
    """Un diccionario cuyos datos también se leen con punto: persona.nombre"""
    def __getattr__(self, n): return self.get(n)
    def __setattr__(self, n, v): self[n] = v`,
  ene_txt: `def ene_txt(v, dentro=False):
    if v is None: return "nada"
    if isinstance(v, bool): return "verdadero" if v else "falso"
    if isinstance(v, float): return str(int(v)) if v == int(v) else format(v, ".12g")
    if isinstance(v, str): return '"' + v + '"' if dentro else v
    if isinstance(v, (list, range)): return "[" + ", ".join(ene_txt(x, True) for x in v) + "]"
    if isinstance(v, dict): return "{" + ", ".join(k + ": " + ene_txt(x, True) for k, x in v.items()) + "}"
    if hasattr(v, "__dict__"): return type(v).__name__ + " {" + ", ".join(k + ": " + ene_txt(x, True) for k, x in vars(v).items()) + "}"
    return str(v)`,
  ene_sumar: `def ene_sumar(a, b):
    return ene_txt(a) + ene_txt(b) if isinstance(a, str) or isinstance(b, str) else a + b`,
  ene_en: `def ene_en(o, i):
    """Las posiciones de Eñe empiezan en 1."""
    if isinstance(o, dict): return o.get(i)
    if i < 1 or i > len(o): raise IndexError(f"Hay {len(o)} elementos y pediste el {ene_txt(i)}")
    return o[int(i) - 1]`,
  ene_poner: `def ene_poner(o, i, v):
    if isinstance(o, dict): o[i] = v
    else: o[int(i) - 1] = v`,
  ene_rango: `def ene_rango(desde, hasta, paso=1):
    """Cuenta incluyendo el último número."""
    lista, n = [], desde
    while (n <= hasta) if paso > 0 else (n >= hasta):
        lista.append(n); n += paso
    return lista`,
  ene_contiene: `def ene_contiene(a, b):
    return ene_txt(b) in a if isinstance(a, str) else b in a`,
  ene_quitar: `def ene_quitar(lista, v):
    if v in lista: lista.remove(v)`,
  ene_redondear: `def ene_redondear(n, d=0):
    k = 10 ** d
    r = math.floor(abs(n) * k * (1 + 2.3e-16) + 0.5) / k
    return -r if n < 0 else r`,
  ene_preguntar_numero: `def ene_preguntar_numero(m):
    while True:
        try: return float(input(m + " ").replace(",", "."))
        except ValueError: print("Necesito un número.")`,
  ene_como_numero: `def ene_como_numero(t):
    n = float(str(t).replace(",", "."))
    return int(n) if n == int(n) else n`,
  ene_unir: `def ene_unir(lista, s=", "): return s.join(ene_txt(x) for x in lista)`,
  ene_reemplazar: `def ene_reemplazar(t, a, b): return t.replace(ene_txt(a), ene_txt(b))`,
  ene_recortar: `def ene_recortar(t, a, b=None): return t[int(a) - 1:b]`,
  ene_como_texto: `def ene_como_texto(v): return ene_txt(v)`,
  ene_lista: `def ene_lista(a): return a[0] if len(a) == 1 and isinstance(a[0], list) else list(a)`,
  ene_suma: `def ene_suma(*a): return sum(ene_lista(a))`,
  ene_promedio: `def ene_promedio(*a): return sum(ene_lista(a)) / len(ene_lista(a))`,
  ene_minimo: `def ene_minimo(*a): return min(ene_lista(a))`,
  ene_maximo: `def ene_maximo(*a): return max(ene_lista(a))`,
  ene_ordenar_lista: `def ene_ordenar_lista(l, campo=None): return sorted(l, key=lambda x: x[campo] if campo else x)`,
  ene_mezclar: `def ene_mezclar(l): return random.sample(l, len(l))`,
  ene_filtrar: `def ene_filtrar(l, f): return [x for x in l if f(x)]`,
  ene_transformar: `def ene_transformar(l, f): return [f(x) for x in l]`,
  ene_posicion: `def ene_posicion(l, v): return l.index(v) + 1 if v in l else 0`,
  ene_pedir: `def ene_pedir(url):
    with urllib.request.urlopen(url) as r: t = r.read().decode("utf-8")
    try: return json.loads(t, object_hook=Ficha)
    except ValueError: return t`,
  ene_a_json: `def ene_a_json(v): return json.dumps(v, ensure_ascii=False, indent=2)`,
  ene_de_json: `def ene_de_json(t): return json.loads(t, object_hook=Ficha)`,
  ene_leer_archivo: `def ene_leer_archivo(r):
    with open(r, encoding="utf-8") as a: return a.read()`,
  ene_escribir_archivo: `def ene_escribir_archivo(r, t):
    with open(r, "w", encoding="utf-8") as a: a.write(ene_txt(t))`,
  ene_bd: `class EneBase:
    """Base de datos SQLite. Las condiciones llegan como SQL con parámetros."""
    def __init__(self): self.con = None
    def conectar(self, ruta):
        self.con = sqlite3.connect(ruta if ruta.endswith(".db") else ":memory:")
    def hacer(self, sql, datos=()):
        if self.con is None: self.conectar("")
        cursor = self.con.execute(sql, list(datos)); self.con.commit(); return cursor
    def insertar(self, tabla, f):
        self.hacer(f"INSERT INTO {tabla} ({', '.join(f)}) VALUES ({', '.join('?' * len(f))})", f.values())
    def buscar(self, sql, datos=()):
        c = self.hacer(sql, datos); tipos = {x[1]: x[2] for x in self.con.execute(f"PRAGMA table_info({sql.split()[3]})")}
        nombres = [d[0] for d in c.description]
        return [Ficha((n, bool(v) if tipos.get(n) == "BOOLEAN" and v is not None else v) for n, v in zip(nombres, fila)) for fila in c.fetchall()]
    def actualizar(self, tabla, f, donde, datos):
        self.hacer(f"UPDATE {tabla} SET {', '.join(c + ' = ?' for c in f)} WHERE {donde}", [*f.values(), *datos])
ene_bd = EneBase()`,
};
const SIN_PYTHON = { Evento: 'los eventos', Contenedor: 'los paneles', Dentro: 'los paneles', Cambiar: 'cambiar elementos', Cada: '«cada»', ConsultarIA: 'consultar ia' };

export function aPython(prog) {
  recorrer(prog.ast, n => {
    const malo = n.fn?.inc?.p ? `«${n.fn.inc.nombre}»` : n.manejador ? 'los eventos' : n.k === 'Crudo' && n.lenguaje === 'javascript' ? 'el código JavaScript' : n.k === 'Usar' ? '«usar»' : SIN_PYTHON[n.k];
    if (malo) throw new ErrorEne(`Python no tiene un equivalente directo para ${malo}.`, n.lin, 0, n.fn?.inc?.t ? 'Las escenas 3D se llevan a Python con la opción «Blender».' : 'La pantalla web solo existe en JavaScript. La consola, los cálculos y los datos sí se traducen.');
  });
  const S = []; let nivel = 0;
  const L = t => S.push('    '.repeat(nivel) + t), Q = s => JSON.stringify(s);
  const nom = n => (PROHIBIDAS.has(n) || n.startsWith('ene_') ? n + '_' : n);
  const par = e => (['Binario', 'Unario'].includes(e.k) ? `(${x(e)})` : x(e));
  const txt = e => (tipoDe(e) === 'txt' ? par(e) : `ene_txt(${x(e)})`);
  function x(e) {
    switch (e.k) {
      case 'Numero': return String(e.v);
      case 'Logico': return e.v ? 'True' : 'False';
      case 'Nada': return 'None';
      case 'Mi': return 'self';
      case 'Texto': return e.partes.map(p => (p.e ? txt(p.e) : Q(p.s))).join(' + ');
      case 'Lista': return `[${e.items.map(x).join(', ')}]`;
      case 'Ficha': return `Ficha({${e.pares.map(([k, v]) => `${Q(k)}: ${x(v)}`).join(', ')}})`;
      case 'Nombre': return e.sim ? nom(e.sim.nombre) : e.inc.nombre in DIRECTAS ? `(lambda *a: ${DIRECTAS[e.inc.nombre](['a[0]', 'a[1]'].slice(0, e.inc.firma.includes(',') ? 2 : 1))})` : `ene_${e.inc.nombre}`;
      case 'Miembro': return e.prop === 'longitud' ? `len(${x(e.obj)})` : PROHIBIDAS.has(e.prop) || ['keys', 'values', 'items', 'get', 'pop', 'copy', 'update', 'clear'].includes(e.prop) ? `${par(e.obj)}[${Q(e.prop)}]` : `${par(e.obj)}.${e.prop}`;
      case 'Indice': return `ene_en(${x(e.obj)}, ${x(e.i)})`;
      case 'Unario': return e.op === '-' ? `-${par(e.a)}` : `not ${par(e.a)}`;
      case 'Binario': {
        if (e.op.endsWith('contiene')) return `${e.op[0] === 'n' ? 'not ' : ''}ene_contiene(${x(e.a)}, ${x(e.b)})`;
        if (e.op === 'y' || e.op === 'o') { const c = z => (tipoDe(z) === 'log' ? par(z) : `bool(${x(z)})`); return `${c(e.a)} ${e.op === 'y' ? 'and' : 'or'} ${c(e.b)}`; }
        if (e.op === '+') { const a = tipoDe(e.a), b = tipoDe(e.b); if (a === 'txt' || b === 'txt') return `${txt(e.a)} + ${txt(e.b)}`; if (!(a === 'num' && b === 'num')) return `ene_sumar(${x(e.a)}, ${x(e.b)})`; }
        return `${par(e.a)} ${{ mod: '%', '^': '**' }[e.op] ?? e.op} ${par(e.b)}`;
      }
      case 'Llamada': {
        const a = e.args.map((v, i) => (['preguntar', 'preguntar_numero'].includes(e.fn.inc?.nombre) && !i ? txt(v) : x(v)));
        if (e.fn.inc) { const n = e.fn.inc.nombre; return DIRECTAS[n] ? DIRECTAS[n](a.map((v, i) => (['Binario', 'Unario', 'Texto'].includes(e.args[i].k) && ['mayusculas', 'minusculas', 'limpiar_espacios', 'separar'].includes(n) ? `(${v})` : v))) : `ene_${n}(${a.join(', ')})`; }
        return `${x(e.fn)}(${a.join(', ')})`;
      }
      case 'Nuevo': return `${nom(e.nombre)}(${e.args.map(x).join(', ')})`;
      case 'Anonima': {
        if (e.cuerpo.length === 1 && e.cuerpo[0].k === 'Devolver') return `lambda ${e.params.map(nom).join(', ')}: ${x(e.cuerpo[0].valor)}`;
        throw new ErrorEne('Python solo acepta funciones sin nombre de una línea.', e.cuerpo[0]?.lin, 0, 'Dale un nombre a esta función: funcion mi_funcion(x) … fin');
      }
      case 'Consulta': {
        const p = [], w = e.arbol ? ` WHERE ${sql(e.arbol, p)}` : '', o = e.orden ? ` ORDER BY ${e.orden} COLLATE NOCASE${e.desc ? ' DESC' : ''}` : '';
        if (e.limite) p.push(x(e.limite));
        const c = `ene_bd.buscar(${Q(`SELECT ${e.tipo === 'contar' ? 'COUNT(*) AS total' : '*'} FROM ${e.tabla}${w}${o}${e.limite ? ' LIMIT ?' : e.uno ? ' LIMIT 1' : ''}`)}${p.length ? `, [${p.join(', ')}]` : ''})`;
        if (e.tipo === 'contar') return `ene_bd.hacer(${Q(`SELECT COUNT(*) FROM ${e.tabla}${w}`)}${p.length ? `, [${p.join(', ')}]` : ''}).fetchone()[0]`;
        return e.uno ? `next(iter(${c}), None)` : c;
      }
    }
    throw new ErrorEne(`Todavía no sé llevar «${e.k}» a Python.`);
  }
  function sql(a, p) {
    if (a.campo !== undefined) return a.campo;
    if (a.valor) { p.push(x(a.valor)); return '?'; }
    if (a.op === 'no') return `NOT (${sql(a.a, p)})`; if (a.op === 'menos') return `-(${sql(a.a, p)})`;
    const l = sql(a.a, p), r = sql(a.b, p);
    if (a.op.endsWith('contiene')) return `instr(${l}, ${r}) ${a.op === 'contiene' ? '>' : '='} 0`;
    return `(${l} ${{ '==': 'IS', '!=': 'IS NOT', y: 'AND', o: 'OR', mod: '%' }[a.op] ?? a.op} ${r})`;
  }
  const bloque = c => { nivel++; const n = S.length; c.forEach(i); if (S.slice(n).every(l => l.trim().startsWith('#') || !l.trim())) L('pass'); nivel--; };
  function funcion(n, metodo) {
    L(`def ${nom(n.nombre)}(${[...(metodo ? ['self'] : []), ...n.params.map(nom)].join(', ')}):`);
    nivel++;
    const ext = [...n.ambito.exteriores].filter(s => s.clase === 'var'), g = ext.filter(s => s.global), nl = ext.filter(s => !s.global);
    if (g.length) L(`global ${g.map(s => nom(s.nombre)).join(', ')}`); if (nl.length) L(`nonlocal ${nl.map(s => nom(s.nombre)).join(', ')}`);
    nivel--; bloque(n.cuerpo);
  }
  const poner = (d, v) => (d.k === 'Nombre' ? `${nom(d.nombre)} = ${v}` : d.k === 'Indice' ? `ene_poner(${x(d.obj)}, ${x(d.i)}, ${v})` : `${x(d)} = ${v}`);
  function i(n) {
    if (n.blanco && S.length) S.push('');
    switch (n.k) {
      case 'Comentario': return L(`# ${n.texto}`);
      case 'Mostrar': return L(`print(${n.args.map(e => (tipoDe(e) === 'txt' ? x(e) : e.k === 'Numero' ? x(e) : `ene_txt(${x(e)})`)).join(', ')})`);
      case 'Asignar': return L(poner(n.destino, x(n.valor)));
      case 'Incrementar': return L(n.destino.k === 'Nombre' && tipoDe(n.destino) === 'num' ? `${nom(n.destino.nombre)} ${n.signo}= ${x(n.valor)}` : poner(n.destino, x({ k: 'Binario', op: n.signo, a: n.destino, b: n.valor })));
      case 'Expresion': return L(x(n.expr));
      case 'Si': n.ramas.forEach((r, k) => { L(`${k ? 'elif' : 'if'} ${x(r.cond)}:`); bloque(r.cuerpo); }); if (n.sino) { L('else:'); bloque(n.sino); } return;
      case 'Repetir': L(`for _ in range(${tipoDe(n.veces) === 'num' && n.veces.k === 'Numero' ? x(n.veces) : `int(${x(n.veces)})`}):`); return bloque(n.cuerpo);
      case 'Mientras': L(`while ${x(n.cond)}:`); return bloque(n.cuerpo);
      case 'Para': {
        const ent = e => e.k === 'Numero' && Number.isInteger(e.v);
        L(`for ${nom(n.var)} in ${!n.paso && ent(n.desde) && ent(n.hasta) ? `range(${n.desde.v}, ${n.hasta.v + 1})` : `ene_rango(${[n.desde, n.hasta, n.paso].filter(Boolean).map(x).join(', ')})`}:`); return bloque(n.cuerpo);
      }
      case 'ParaCada': L(`for ${nom(n.var)} in list(${x(n.lista)}):`); return bloque(n.cuerpo);
      case 'Funcion': funcion(n); return S.push('');
      case 'Molde': {
        L(`class ${nom(n.nombre)}:`); nivel++;
        L(`def __init__(${['self', ...n.params.map(nom)].join(', ')}):`); nivel++; if (!n.params.length) L('pass'); n.params.forEach(p => L(`self.${p} = ${nom(p)}`)); nivel--;
        n.metodos.forEach(m => { if (m.k === 'Funcion') funcion(m, true); else i(m); }); nivel--; return S.push('');
      }
      case 'Devolver': return L(n.valor ? `return ${x(n.valor)}` : 'return');
      case 'Romper': return L('break');
      case 'Continuar': return L('continue');
      case 'Intentar': L('try:'); bloque(n.cuerpo); L(`except Exception as _e:`); if (n.error) S.push(`${'    '.repeat(nivel + 1)}${nom(n.error)} = str(_e)`); return bloque(n.falla);
      case 'Agregar': return L(`${x(n.lista)}.append(${x(n.valor)})`);
      case 'Quitar': return L(`ene_quitar(${x(n.lista)}, ${x(n.valor)})`);
      case 'Conectar': return L(`ene_bd.conectar(${x(n.ruta)})`);
      case 'CrearTabla': return L(`ene_bd.hacer(${Q(`CREATE TABLE IF NOT EXISTS ${n.nombre} (id INTEGER PRIMARY KEY, ${n.columnas.map(([c, t]) => `${c} ${TIPOS_SQL[t]}`).join(', ')})`)})`);
      case 'GuardarEn': return L(`ene_bd.insertar(${Q(n.tabla)}, ${x(n.valor)})`);
      case 'Actualizar': { const p = [], w = sql(n.arbol, p); return L(`ene_bd.actualizar(${Q(n.tabla)}, ${x(n.valor)}, ${Q(w)}, [${p.join(', ')}])`); }
      case 'BorrarDe': { const p = [], w = sql(n.arbol, p); return L(`ene_bd.hacer(${Q(`DELETE FROM ${n.tabla} WHERE ${w}`)}, [${p.join(', ')}])`); }
      case 'Crudo': return n.texto.split('\n').forEach(l => S.push(l));
    }
    throw new ErrorEne(`Todavía no sé llevar «${n.k}» a Python.`, n.lin);
  }
  prog.ast.cuerpo.forEach(i);
  const cuerpo = S.join('\n').replace(/\n{3,}/g, '\n\n').trim();

  // Solo las ayudas necesarias, y las ayudas de esas ayudas.
  const usa = new Set(); const mirar = t => { for (const k in AYUDAS) if (!usa.has(k) && new RegExp(`\\b${k}\\b`).test(t)) { usa.add(k); mirar(AYUDAS[k]); } };
  mirar(cuerpo);
  const ayudas = Object.keys(AYUDAS).filter(k => usa.has(k)).map(k => AYUDAS[k]).join('\n\n');
  const todo = ayudas + '\n' + cuerpo;
  const mods = ['math', 'random', 'time', 'json', 'sqlite3', 'datetime'].filter(m => new RegExp(`\\b${m}\\.`).test(todo)); if (/urllib\./.test(todo)) mods.push('urllib.request');
  return { codigo: cuerpo, completo: `${mods.map(m => `import ${m}\n`).join('')}${mods.length ? '\n' : ''}${ayudas ? `# --- ayudas de Eñe ---\n${ayudas}\n\n# --- tu programa ---\n` : ''}${cuerpo}\n` };
}
