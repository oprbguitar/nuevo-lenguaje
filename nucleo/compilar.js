// La puerta de entrada: texto en español → lo que necesites.
import { analizar, analizarExpresion } from './sintaxis.js';
import { revisar } from './semantica.js';
import { aJavaScript } from './generar-js.js';
import { aPython } from './generar-python.js';
import { aMaquina } from './generar-maquina.js';
import { aEne, aExpresion, partes } from './generar-ene.js';
import { explicar } from './explicar.js';

export const VERSION = '0.2.0';

/** Analiza y revisa. Lanza ErrorEne si algo no se entiende. */
export function compilar(fuente, opciones = {}) {
  const ast = opciones.ast ?? analizar(fuente);
  const prog = revisar(ast, opciones);
  return {
    ...prog,
    javascript: (o = {}) => aJavaScript(prog, o),
    python: () => aPython(prog),
    maquina: () => aMaquina(prog),
    explicacion: () => explicar(ast),
    ordenado: () => aEne(ast.cuerpo) + '\n',
  };
}
export { analizar, analizarExpresion, aEne, aExpresion, partes };
