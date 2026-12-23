# DESIGN.md — Portal de Eñe

## 1. Intención
- **Modo de superficie:** operate (el taller) con zonas de lectura (guía).
- **Usuario principal:** alguien que habla español y nunca programó, desde los 9 o 10 años; también el autor, que experimenta con el lenguaje.
- **Tarea principal:** escribir o armar un programa, ejecutarlo y entender qué pasó.
- **Decisiones que toma aquí:** qué construir, si usar código o bloques, a qué lenguaje llevarlo.
- **Densidad objetivo:** alta en el taller, media en la guía.

## 2. Dirección visual (salida de design-pick)
- **Arquetipo:** tablero de estado por zonas. Cada zona tiene una función fija: piezas, programa, resultado.
- **Tipografía:** Public Sans (interfaz y lectura) / IBM Plex Mono (código).
- **Paleta:** pizarra + cian. Tinta `#12181F`, superficie `#F5F8FA`, acento `#0CA678`, apoyo `#1098AD`.
- **Geometría:** todos los recuadros con bordes redondeados: 6px en piezas pequeñas, 8px en controles y 12px en zonas y ventanas. Los indicadores de estado son circulares. Es una preferencia expresa del propietario.
- **Motion:** mínimo; solo color y borde. El único movimiento con significado es el nudo que se enciende al ejecutar.
- **Por qué encaja:** programar es enlazar ideas en orden. El **hilo con nudos** (una línea que une cada instrucción) hace visible ese orden y se repite en bloques, misiones y en la historia de los lenguajes. Recuerda a la virgulilla de la ñ y al quipu andino.
- **Qué cambió respecto a proyectos anteriores:** sin mapas ni cronogramas, sin naranja como acento; el color de categoría vive en el borde de cada bloque.

### Direcciones consideradas
1. Consola a pantalla completa con chat lateral: rápida, pero intimida a quien empieza.
2. Lienzo libre de nodos y cables: vistosa, pero ilegible en programas de más de 15 pasos.
3. **Zonas fijas con hilo vertical (elegida):** el código y los bloques son la misma estructura, así que se puede pasar de uno a otro sin perder nada.

## 3. Tokens
Están al inicio de `portal/estilos.css`. Ningún componente usa valores fuera de esa escala.

Cinco temas redefinen los mismos colores: claro (por defecto), oscuro, pastel y alto contraste claro y oscuro. Sin elección guardada, se respeta `prefers-contrast`. La pantalla de los programas siempre es clara, porque sus colores los decide quien programa.

## 4. Componentes
| Componente | Variantes | Estados |
|---|---|---|
| Botón | primario, normal, fantasma, peligro | hover, active, focus-visible, disabled, cargando |
| Pestaña / segmento | navegación, resultado, código–bloques | hover, focus-visible, seleccionada |
| Bloque | 12 categorías | seleccionado, ejecutándose, con error, arrastrando |
| Misión | pendiente, actual, lograda | icono y texto, no solo color |
| Menú lateral | completo, compacto, cajón | hover con nombre, focus-visible, sección actual |
| Ayuda | panel lateral, pantalla completa en móvil | sigue la sección; Escape la cierra |
| Interruptor del portal | encendido, apagado, solo navegador | texto + indicador |

## 5. Color de categoría
El color acompaña siempre a una palabra. Nunca es la única señal.

## 6. Responsive
| Ancho | Cambio estructural |
|---|---|
| 360 | Menú en cajón y barra inferior. En el taller, una zona a la vez, con barra inferior: Piezas, Programa, Resultado |
| 768 | Programa y resultado lado a lado; las piezas se abren a pedido |
| 1280 | Menú compacto y tres zonas fijas |
| 1600 | Menú completo y tres zonas, con más ancho para el programa y el resultado |

Las zonas del taller responden al ancho disponible (consultas de contenedor), no al de la pantalla: con el menú completo o la ayuda abierta, las piezas pasan a abrirse a pedido.

En móvil, los servicios del encabezado se reducen a iconos y conservan su nombre accesible. El programa se ejecuta en un marco aislado (`portal/aislar.js`) con sus propios estilos (`nucleo/web.js`).

## 7. Accesibilidad
- Texto sobre acento en tinta oscura (5.9:1). El acento nunca se usa como texto sobre blanco; para eso está `--accent-text`.
- Bloques operables con teclado: seleccionar, mover, duplicar y borrar sin arrastrar.
- `prefers-reduced-motion` respetado en el portal y en las páginas exportadas.

## 8. Prohibido en este proyecto
Degradados, tarjetas como estructura por defecto, métricas inventadas, texto en inglés fuera de la versión inglesa, que se elige con el botón del encabezado.

## 9. Auditoría
Ver la sección «Pruebas» de `documentacion/desarrollo.md`.
