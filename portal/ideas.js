// De una frase en español a un programa, con reglas y sin IA. Entiende pocas cosas, pero al instante y sin conexión.
import { COLORES } from '../nucleo/colores.js';
import { RESERVADAS } from '../nucleo/palabras.js';

const plano = t => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const NUM = { un: 1, una: 1, uno: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8, nueve: 9, diez: 10, doce: 12, veinte: 20, cien: 100 };
const numero = w => NUM[w] ?? (/^\d+$/.test(w ?? '') ? Number(w) : null);
const limpio = s => s.replace(/["{}\\\n]/g, '').trim();
const variable = s => { let v = plano(s).trim().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '').replace(/^(\d)/, 'n$1') || 'dato'; if (RESERVADAS.has(v) || v === 'id') v += '_1'; return v; };
const FORMAS = { cubo: ['cubo 2', 1], caja: ['caja 3, 1.5, 2', 0.75], esfera: ['esfera 1.2', 1.2], bola: ['esfera 1.2', 1.2], pelota: ['esfera 1.2', 1.2], cilindro: ['cilindro 1, 2', 1], cono: ['cono 1, 2', 1], piramide: ['piramide 2, 2', 1], dona: ['rosquilla 1.2, 0.4', 1.6], rosquilla: ['rosquilla 1.2, 0.4', 1.6], anillo: ['rosquilla 1.4, 0.15', 1.6] };

/** Devuelve { codigo, dice } o null. */
export function idea(frase) {
  const f = plano(frase), pal = f.match(/[a-z0-9]+/g) ?? [];

  // Formas 3D: «dos cubos rojos y una esfera azul que giren»
  const formas = [];
  pal.forEach((p, i) => {
    const base = p in FORMAS ? p : p.replace(/e?s$/, '') in FORMAS ? p.replace(/e?s$/, '') : p.replace(/s$/, '') in FORMAS ? p.replace(/s$/, '') : null; if (!base) return;
    let color = null; for (const w of pal.slice(i + 1, i + 4)) { if (w in FORMAS || w === 'y') break; const c = [w, w.replace(/s$/, ''), w.replace(/es$/, ''), w.replace(/as?$/, 'o')].find(x => x in COLORES); if (c) { color = c; break; } }
    formas.push({ base, color, n: Math.min(20, Math.max(1, numero(pal[i - 1]) ?? 1)) });
  });
  if (formas.length && !/\b(area|volumen|perimetro)\b/.test(f)) {
    const gira = /\b(gir|rot|vuelt|muev|anim)/.test(f), total = formas.reduce((a, x) => a + x.n, 0), L = ['# Hecho a partir de tu idea', `escena "${/noche|espacio|estrell/.test(f) ? 'noche' : 'cielo'}"`, `camara ${Math.max(5, total * 2)}, ${Math.max(4, total + 2)}, ${Math.max(7, total * 2.4).toFixed(0)}`, `piso ${Math.max(8, total * 4)}, "pasto"`]; if (gira) L.push('formas = []');
    let k = 0; const cs = ['coral', 'celeste', 'dorado', 'turquesa', 'morado'];
    for (const x of formas) for (let i = 0; i < x.n; i++) { const [orden, y] = FORMAS[x.base], v = `forma${++k}`; L.push('', `${v} = ${orden}, "${x.color ?? cs[k % cs.length]}"`, `mover ${v}, ${((k - (total + 1) / 2) * 3).toFixed(1).replace('.0', '')}, ${y}, 0`); if (gira) L.push(`agregar ${v} a formas`); }
    if (gira) L.push('', 'cada cuadro', '  para cada forma en formas', '    rotar forma, 0, 1, 0', '  fin', 'fin');
    return { codigo: L.join('\n') + '\n', dice: `una escena 3D con ${total} ${total === 1 ? 'forma' : 'formas'}` };
  }

  // Gráficos: «un gráfico de barras con lunes 3, martes 5»
  if (/\bgrafic/.test(f)) {
    const pares = [...frase.matchAll(/([\p{L}]+)\s*[:=]?\s*(\d+(?:[.,]\d+)?)/gu)].map(m => [variable(m[1]), m[2].replace(',', '.')]), datos = pares.length > 1 ? pares : [['lunes', 3], ['martes', 5], ['miercoles', 2]];
    return { codigo: `# Cambia los números por los tuyos\ndatos = {${datos.map(p => p.join(': ')).join(', ')}}\ntitulo "Mi gráfico"\ngrafico "${/torta|pastel|circular/.test(f) ? 'torta' : /linea/.test(f) ? 'lineas' : 'barras'}", datos\n`, dice: 'un gráfico' };
  }

  // Registro con base de datos: «guardar libros con título, autor y páginas»
  let m = /\b(?:guardar|guarde|registrar|registre|registro de|lista de|base de datos de|control de|inventario de|agenda de)\s+(?:mis |los |las |unos |unas )?([\p{L}]+)(?:.*?\bcon\b\s+(.+))?/iu.exec(frase);
  if (m) {
    const tabla = variable(m[1]), cols = (m[2] ?? 'nombre, detalle').split(/,|\s+y\s+/).map(limpio).map(c => c.replace(/^(su|sus|el|la|los|las|un|una)\s+/i, '')).filter(Boolean).slice(0, 5).map(c => ({ et: c[0].toUpperCase() + c.slice(1), v: variable(c), num: /preci|cantidad|edad|pagin|nota|total|monto|stock|peso|cost|numero|puntaj|ano\b|horas/.test(plano(c)) }));
    const usados = new Set(); cols.forEach(c => { while (usados.has(c.v) || c.v === tabla) c.v += '_2'; usados.add(c.v); });
    return { codigo: `# Hecho a partir de tu idea: guarda y muestra ${limpio(m[1])}\nconectar base "${tabla}.db"\ncrear tabla ${tabla} con ${cols.map(c => `${c.v} ${c.num ? 'numero' : 'texto'}`).join(', ')}\n\nventana "${limpio(m[1])}"\ntitulo "Registro de ${limpio(m[1])}"\n\nfila\n${cols.map((c, i) => `  campo${i + 1} = ${c.num ? 'campo_numero' : 'campo'} "${c.et}"`).join('\n')}\n  guardar_boton = boton "Guardar"\nfin\n\npanel resultados\nfin\n\nfuncion refrescar()\n  limpiar resultados\n  dentro de resultados\n    mostrar_tabla buscar en ${tabla} ordenar por id descendente\n  fin\nfin\n\nal pulsar guardar_boton\n  guardar en ${tabla} {${cols.map((c, i) => `${c.v}: campo${i + 1}.valor`).join(', ')}}\n  aviso "Guardado"\n  refrescar()\nfin\n\nrefrescar()\n`, dice: `un registro de ${limpio(m[1])} con base de datos` };
  }

  // «repite 5 veces hola»
  m = /\brepit[aei]r?\w*\s+(\w+)\s+veces\s*[:,]?\s*(.+)/i.exec(plano(frase)); if (m && numero(m[1])) { const que = limpio(frase.slice(-m[2].length)); return { codigo: `repetir ${numero(m[1])} veces\n  mostrar "${que}"\nfin\n`, dice: 'un ciclo' }; }
  // «tabla del 7»
  m = /\btabla (?:del|de multiplicar del?) (\w+)/.exec(f); if (m && numero(m[1])) { const n = numero(m[1]); return { codigo: `# Tabla de multiplicar del ${n}\npara i desde 1 hasta 12\n  mostrar "${n} x {i} = {${n} * i}"\nfin\n`, dice: `la tabla del ${n}` }; }
  if (/\b(sum[aeo]\w*|calculadora)\b/.test(f)) return { codigo: 'ventana "Calculadora"\ntitulo "Calculadora"\nfila\n  a_campo = campo_numero "Primer número"\n  b_campo = campo_numero "Segundo número"\n  operacion = opciones "Operación", ["sumar", "restar", "multiplicar", "dividir"]\nfin\nresultado = texto ""\n\nboton "Calcular" al pulsar\n  n1 = a_campo.valor\n  n2 = b_campo.valor\n  si operacion.valor es "sumar"\n    cambiar resultado a n1 + n2\n  sino si operacion.valor es "restar"\n    cambiar resultado a n1 - n2\n  sino si operacion.valor es "multiplicar"\n    cambiar resultado a n1 * n2\n  sino si n2 es 0\n    cambiar resultado a "No se puede dividir entre cero"\n  sino\n    cambiar resultado a n1 / n2\n  fin\nfin\n', dice: 'una calculadora' };
  m = /\b(?:cuenta regresiva|temporizador|cronometro)\b(?:\D*(\d+))?/.exec(f); if (m) { const n = Number(m[1] ?? 10); return { codigo: `titulo "Cuenta regresiva"\nquedan = ${n}\nreloj = texto quedan\nreloj.tamaño = 64\n\nmientras quedan > 0\n  esperar 1 segundos\n  restar 1 a quedan\n  cambiar reloj a quedan\nfin\ncambiar reloj a "¡Listo!"\n`, dice: 'una cuenta regresiva' }; }
  return null;
}
/** Si no hay regla, propone el ejemplo más cercano. */
export function ejemploCercano(frase) {
  const f = plano(frase), C = { juego_de_preguntas: 'pregunta quiz trivia examen cuestionario animales', lista_de_compras: 'lista compra pendiente tarea', tienda: 'tienda venta producto negocio bodega', atrapa_la_estrella: 'juego atrapar flecha teclado videojuego', adivina_el_numero: 'adivina numero secreto', sistema_solar: 'planeta solar espacio sol', robot: 'robot 3d modelo personaje', ciudad: 'ciudad edificio casa', flor: 'dibuj flor pintar lapiz', clima: 'clima tiempo temperatura', mascota_virtual: 'mascota perro gato', asistente: 'chat asistente inteligencia conversar', analiza_notas: 'nota promedio salon alumno colegio', agenda: 'agenda recordar' };
  let mejor = null, p = 0; for (const k in C) { const n = C[k].split(' ').filter(w => f.includes(w)).length; if (n > p) { p = n; mejor = k; } } return mejor;
}
