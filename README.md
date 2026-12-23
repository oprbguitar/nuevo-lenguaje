# Eñe · programa en español

**Eñe** es un lenguaje de programación en español: las órdenes, los errores, las consultas a la base de datos y el entorno. Escribes código, unes bloques o dices con tus palabras qué quieres crear, y obtienes programas de consola, aplicaciones web, bases de datos, dibujos y mundos 3D.

**[Probarlo en el navegador → lenguaje.capta.click](https://lenguaje.capta.click/)** · No hay que instalar nada. La página está en español y en inglés.

```text
nombre = preguntar "¿Cómo te llamas?"

repetir 3 veces
  mostrar "¡Hola, {nombre}!"
fin
```

![El taller de Eñe: piezas a la izquierda, programa al centro y un robot 3D como resultado](documentacion/graficos/taller-3d.jpg)

> «Eñe» es un nombre provisional. Versión 0.2.0: sirve para aprender, crear prototipos y hacer herramientas pequeñas. No lo uses todavía para sistemas críticos.

## Empezar

Necesitas [Node.js](https://nodejs.org) 22.13 o posterior. Eñe no instala ninguna otra dependencia.

```text
git clone https://github.com/oprbguitar/nuevo-lenguaje
cd nuevo-lenguaje
```

| Quiero… | Windows | Linux y Mac |
|---|---|---|
| Encender el portal | doble clic en `Encender portal.cmd` | `sh encender.sh` |
| Apagar el portal | doble clic en `Apagar portal.cmd`, o el interruptor de la página | `sh apagar.sh`, o el interruptor de la página |
| Abrir la consola | `.\ene` | `./ene` |
| Ejecutar un ejemplo | `.\ene ejemplos\adivina_el_numero.ene` | `./ene ejemplos/adivina_el_numero.ene` |

El portal abre en `http://localhost:5005/portal/` y solo se puede ver desde tu equipo.

## Qué puedes hacer

| Tipo de programa | Ejemplos incluidos | Qué usa |
|---|---|---|
| Consola | [adivina el número](ejemplos/adivina_el_numero.ene), [mascota virtual](ejemplos/mascota_virtual.ene), [analiza notas](ejemplos/analiza_notas.ene) | preguntas, listas, moldes |
| Web y escritorio | [lista de compras](ejemplos/lista_de_compras.ene), [juego de preguntas](ejemplos/juego_de_preguntas.ene) | ventanas, botones, eventos |
| Bases de datos | [tienda](ejemplos/tienda.ene), [agenda](ejemplos/agenda.ene) | tablas, búsquedas, gráficos |
| Dibujo y juegos 2D | [flor](ejemplos/flor.ene), [atrapa la estrella](ejemplos/atrapa_la_estrella.ene) | lápiz, lienzo, teclado |
| Mundos 3D | [sistema solar](ejemplos/sistema_solar.ene), [robot](ejemplos/robot.ene), [ciudad](ejemplos/ciudad.ene) | escena, cámara, movimiento |
| Conexiones | [asistente con IA](ejemplos/asistente.ene), [clima](ejemplos/clima.ene), [hasta la máquina](ejemplos/carrera_de_la_maquina.ene), [tres idiomas](ejemplos/tres_idiomas.ene) | IA, internet, WebAssembly, Python |

### Código y bloques son lo mismo

Puedes cambiar entre los dos modos cuando quieras. Los bloques se enlazan en un hilo que va del **Comienzo** al **Fin**; cada nudo se enciende al ejecutarse.

![El mismo programa en bloques enlazados](documentacion/graficos/taller-bloques.jpg)

### Bases de datos en español

```text
conectar base "tienda.db"
crear tabla productos con nombre texto, precio numero

guardar en productos {nombre: "Pan", precio: 0.5}
baratos = buscar en productos donde precio < 5 ordenar por nombre
actualizar productos donde nombre es "Pan" con {precio: 0.6}
```

La pestaña **SQL** muestra la consulta equivalente. El mismo programa funciona con cuatro formas de guardar: memoria, navegador, archivo JSON y archivo SQLite.

![Una tienda con formulario, tabla y gráfico](documentacion/graficos/taller-datos.jpg)

### 3D que sale hacia otros programas

```text
escena "cielo"
robot = cubo 2, "turquesa"

cada cuadro
  rotar robot, 0, 1, 0
fin
```

Una escena se puede exportar como script de Python para Blender, o como modelo OBJ o STL.

### Dilo con tus palabras

En el taller escribe *«dos cubos rojos que giren»* o *«guardar libros con título, autor y páginas»*. Eñe reconoce pedidos frecuentes con reglas propias, sin internet. Si conectas una IA, también atiende pedidos libres, explica errores y propone correcciones. Antes de mostrarte el código de la IA, el compilador lo revisa.

### Aprender con misiones

Hay diez misiones con objetivos que se marcan solos, desde mostrar un saludo hasta crear un mundo 3D.

### Un entorno que se adapta

El menú lateral se pliega con un botón o con Ctrl + B, y en el celular se abre como cajón. En **Vista** eliges entre cinco temas, dos de alto contraste. **Ayuda** explica la sección que tienes abierta, **Documentación** se puede buscar y **Administrador** controla el portal de tu equipo.

![El taller en tema oscuro, con el menú completo y la ayuda abierta](documentacion/graficos/taller-oscuro.jpg)

## Cómo funciona

![El viaje de un programa, desde el texto hasta el resultado](documentacion/graficos/viaje.svg)

Eñe tiene su propio compilador. Lee tu texto, arma un árbol, lo revisa y lo **traduce**:

| Destino | Para qué | Alcance |
|---|---|---|
| JavaScript | navegador, escritorio y consola | todo el lenguaje |
| Python | integrarte con su mundo | lógica, datos y 3D para Blender; sin pantallas ni eventos |
| WebAssembly | ver el lenguaje de máquina | funciones que solo usan números |

**¿Por qué JavaScript como base?** Porque el mismo motor ya está en todos los navegadores y en Windows, Linux y Mac, tiene gráficos 3D y compila a código de máquina mientras ejecuta. Así una persona ve su resultado de inmediato, sin instalar un compilador.

![La pestaña Máquina muestra los bytes reales de una función](documentacion/graficos/taller-maquina.jpg)

![Cómo se conectan portal, consola, núcleo, servidor local y salidas](documentacion/graficos/arquitectura.svg)

Tu programa corre en un marco aislado del navegador: no puede leer el portal ni la clave de la IA. Más detalle en [desarrollo](documentacion/desarrollo.md).

## La consola

```text
ene                                  prueba línea por línea
ene programa.ene                     ejecuta
ene explicar programa.ene            lo cuenta en palabras
ene revisar programa.ene             busca errores
ene traducir programa.ene --a python
ene construir programa.ene --para escritorio
ene portal encender | apagar | estado
ene ayuda redondear
```

`construir` admite `web`, `escritorio`, `python`, `blender`, `obj` y `stl`. La opción `escritorio` crea una página autónoma con lanzadores para Windows, Linux y Mac: usa el navegador del equipo en modo aplicación, no es un `.exe`.

## Conectar una inteligencia artificial

Es opcional. En el portal local, pulsa **Conectar IA** y elige Claude, un servicio compatible con OpenAI o un modelo local con Ollama. La clave se guarda en `config/ia.json`, fuera de Git, y nunca se envía al navegador. Los servicios en línea cobran según su tarifa.

La página pública no tiene servidor propio, por eso allí la IA no se puede conectar: hay que descargar el portal.

## De la máquina a tus palabras

![Línea de tiempo: la misma suma, del código de máquina a Eñe](documentacion/graficos/historia.svg)

Lee la historia completa, los proyectos en español y en chino, y la comparación con Rust, Zig, Mojo y Bun en [historia y proyectos relacionados](documentacion/historia.md).

## Límites actuales

- Se traduce a JavaScript: no compite en velocidad con Rust, Zig o Mojo.
- La traducción a Python no incluye pantallas ni eventos.
- WebAssembly solo cubre funciones numéricas.
- El 3D usa figuras simples, sin texturas ni importación de modelos.
- SQLite y la IA necesitan el portal local o la consola.
- Los scripts para Blender y los lanzadores de escritorio se generan, pero aún no se han probado dentro de Blender ni en Linux y Mac.

## Documentación

- [El lenguaje, paso a paso](documentacion/lenguaje.md)
- [Todas las órdenes](documentacion/ordenes.md)
- [Desarrollo: arquitectura, pruebas y publicación](documentacion/desarrollo.md)
- [Historia y proyectos relacionados](documentacion/historia.md)
- [Sistema de diseño del portal](DESIGN.md)
- [Perfil](documentacion/perfil.md), [estado](documentacion/estado.md) y [decisiones](documentacion/decisiones/) del proyecto
- [Instrucciones para agentes de IA](AGENTS.md)

## Licencia

[MIT](LICENSE): puedes usar, cambiar y compartir Eñe si conservas el aviso. Los programas que escribas son tuyos. El motivo y el alcance están en la [decisión 002](documentacion/decisiones/002-licencia-mit.md).
