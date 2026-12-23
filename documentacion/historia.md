# Historia y proyectos relacionados

![La misma suma, del código de máquina a Eñe](graficos/historia.svg)

## Del nivel bajo al nivel alto

Un procesador solo entiende números. El **ensamblador** les puso nombres cortos; **Fortran** permitió escribir fórmulas; **C** hizo que un mismo programa sirviera en máquinas distintas; **Python** se acercó a la lectura humana. *Bajo nivel* significa cerca de la máquina y con más control; *alto nivel*, cerca de las personas y con menos detalle. Uno no es mejor que otro: resuelven problemas distintos.

En Eñe puedes recorrer ese camino: escribe una función con números y abre la pestaña **Máquina** para ver sus bytes de WebAssembly.

## Programar en el propio idioma

| Proyecto | Idioma | Qué es |
|---|---|---|
| [PSeInt](https://sourceforge.net/projects/pseint/) | español | Pseudocódigo y diagramas de flujo para aprender |
| [Latino](https://github.com/lenguaje-latino/latino) | español | Lenguaje con intérprete propio ([reportaje](https://restofworld.org/2022/programadores-america-latina-codigo-espanol)) |
| [EsJS](https://github.com/es-js/esjs) | español | JavaScript con palabras en español |
| [SIMPL3](https://revistas.unal.edu.co/index.php/actio/article/view/110951) | español | Propuesta académica |
| [Hedy](https://hedy.org) | decenas de idiomas | Aprendizaje gradual, por niveles |
| [wenyan-lang](https://github.com/wenyan-lang/wenyan) | chino clásico | Compila a JavaScript, Python y Ruby |
| [易语言 (Yi)](https://zh.wikipedia.org/wiki/%E6%98%93%E8%AF%AD%E8%A8%80) | chino | Lenguaje con entorno visual para Windows |
| [Blockly](https://github.com/google/blockly) | varios | Biblioteca de bloques encajables |

Eñe no copia código de ninguno. Toma de ellos ideas probadas: el pseudocódigo como puerta de entrada, traducir en vez de empezar de cero, avanzar por pasos y mezclar bloques con texto. Lo que intenta reunir es código, bloques, base de datos, 3D, IA y misiones en un solo entorno en español.

## ¿Y las herramientas más rápidas?

- **[Bun](https://bun.com/blog/bun-joins-anthropic)** es un entorno para ejecutar JavaScript, no un lenguaje. [Anthropic lo compró en diciembre de 2025](https://www.anthropic.com/news/anthropic-acquires-bun-as-claude-code-reaches-usd1b-milestone) y Claude Code lo usa. Nació en Zig y [en 2026 se reescribió en Rust](https://www.infoq.com/news/2026/09/bun-AI-rewrite-zig-rust-4-months).
- **Rust** y **Zig** compilan a código de máquina. Su velocidad [suele ser parecida](https://users.rust-lang.org/t/is-zig-lang-faster-than-rust/70390); cambia más por cómo se escribe el programa que por el lenguaje.
- **[Mojo](https://www.modular.com/blog/modular-26-5-mojo-1-0-is-here)** llegó a su versión 1.0 en agosto de 2026. Tiene sintaxis cercana a Python y apunta al cálculo intensivo y a la IA.

Ningún lenguaje es «el más rápido» en todo. Eñe elige otra meta: que pase poco tiempo entre una idea y verla funcionando. Se apoya en motores de JavaScript, que ya son veloces, y sus funciones numéricas pueden bajar a WebAssembly.
