// Junta el programa y lo que necesita del núcleo en un único archivo HTML que funciona sin internet.
export const MODULOS_PAGINA = ['palabras', 'colores', 'datos', 'escena3d', 'mundo3d', 'ejecucion', 'web', 'pagina'];

/** Une varios módulos en un solo texto: cada uno queda en M.nombre. */
export function unirModulos(modulos, fuentes) {
  return modulos.map(m => {
    const nombres = [];
    const codigo = fuentes[m]
      .replace(/^import \{([^}]*)\} from '\.\.?\/(?:nucleo\/)?(\w+)\.js';$/gm, (_, l, de) => `const {${l.replace(/\bas\b/g, ':')}} = M.${de};`)
      .replace(/^export ((?:async )?function\*?|class|const|let) (\w+)/gm, (_, t, n) => { nombres.push(n); return `${t} ${n}`; });
    return `M.${m} = (() => {\n${codigo}\nreturn { ${nombres.join(', ')} };\n})();`;
  }).join('\n');
}
/** Evita que un texto cierre la etiqueta <script> que lo contiene. */
export const seguro = s => s.replace(/<\/(script)/gi, '<\\/$1').replace(/<!--/g, '<\\!--');

/** `fuentes`: { palabras: 'texto del módulo', … } */
export function empaquetar({ js, titulo = 'Programa Eñe', fuentes }) {
  const html = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  return `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${html(titulo)}</title>
</head>
<body>
<script type="module">
// Programa hecho en Eñe. Incluye su motor: MIT, Copyright (c) 2026 Pierre R. Boss (oprbguitar)
// https://github.com/oprbguitar/nuevo-lenguaje/blob/main/LICENSE
const M = {};
${seguro(unirModulos(MODULOS_PAGINA, fuentes))}
M.pagina.arrancar(${seguro(JSON.stringify(js))}, ${seguro(JSON.stringify(titulo))});
</script>
</body>
</html>
`;
}
