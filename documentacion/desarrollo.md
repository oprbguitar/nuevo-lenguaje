# Desarrollo

Eñe está escrito en JavaScript puro (módulos ES), sin dependencias ni paso de compilación. Necesita Node 22.13 o posterior.

![Arquitectura](graficos/arquitectura.svg)

## Carpetas

| Carpeta | Contenido |
|---|---|
| `nucleo/` | Compilador y ejecución. Funciona igual en el navegador y en Node |
| `consola/` | El comando `ene` y la conversación línea por línea |
| `servidor/` | Portal local, SQLite y conexión con la IA |
| `portal/` | Página: taller, bloques, misiones, ejemplos y guía, en español e inglés |
| `ejemplos/` | Programas listos y su índice |
| `documentacion/` | Estas guías y sus gráficos |
| `herramientas/` | Generar la lista de órdenes y preparar la página pública |
| `pruebas/` | Pruebas automáticas |

Dentro de `portal/`: `antes.js` aplica tema y menú antes de pintar, `navegacion.js` define las secciones y arma menú, temas y ayuda, y `administrar.js` muestra el estado del portal local.

### Agregar una sección al portal

1. Añádela a `SECCIONES`, en `portal/navegacion.js`, con sus textos en los dos idiomas.
2. Crea su `<section id="vista-…">` en `portal/index.html` y dibújala desde `ir()`, en `portal/app.js`.

El menú y la ayuda se actualizan solos; las pruebas avisan si falta algo.

## El compilador

1. `lexico.js` corta el texto en palabras.
2. `sintaxis.js` arma el árbol.
3. `semantica.js` revisa nombres y usos, y sugiere correcciones.
4. `generar-js.js`, `generar-python.js`, `generar-maquina.js` y `generar-ene.js` traducen el mismo árbol.
5. `ejecucion.js` aporta las órdenes; un *anfitrión* decide cómo mostrar, preguntar o guardar en cada ambiente.

`compilar.js` reúne todo: `compilar(fuente).javascript()`, `.python()`, `.maquina()`, `.explicacion()` y `.ordenado()`.

### Agregar una orden

1. Descríbela en `INCORPORADAS`, en `nucleo/palabras.js`.
2. Prográmala en `nucleo/ejecucion.js` (o `web.js` y `mundo3d.js` si dibuja).
3. Si tiene sentido en Python, agrégala en `generar-python.js`.
4. Tradúcela en `portal/idioma.js` y escribe una prueba.
5. Ejecuta `node herramientas/referencia.mjs`.

## Seguridad

- El programa corre en un `iframe` con `sandbox` y sin el origen del portal; se comunica solo por mensajes.
- El servidor escucha únicamente en `127.0.0.1`, rechaza nombres de servidor ajenos y exige un permiso distinto en cada encendido.
- La clave de la IA vive en `config/ia.json`, excluido de Git, y el navegador nunca la recibe.
- En la **consola** no hay aislamiento: un `.ene` puede leer archivos y usar `codigo javascript` o `python`. Ejecuta solo programas en los que confíes.

## Pruebas

```text
npm run probar
```

Cubren el lenguaje y sus errores, que JavaScript y Python muestren lo mismo, WebAssembly, los ejemplos, las misiones, la versión en inglés, la base en memoria y en SQLite, el servidor, la consola, la navegación, los temas y la IA con un servicio simulado.

Revisión del portal en el navegador:

- Sin desbordes a 360, 768, 1280 y 1600 píxeles.
- Contraste de texto de al menos 4.5:1 en los cinco temas y nombre accesible en todos los controles.
- Uso con teclado en bloques, foco visible y respeto por `prefers-reduced-motion`.

Sin probar todavía: una IA real con clave, Blender, y los lanzadores en Linux y Mac.

## Publicar la página

`node herramientas/preparar-web.mjs` reúne los archivos públicos en `salida/web`. No incluye el servidor, los datos ni la configuración. `npx wrangler deploy` los publica en Cloudflare con el dominio de `wrangler.jsonc`. `npm run publicar` hace ambas cosas; quien use su propia copia debe cambiar antes ese dominio.
