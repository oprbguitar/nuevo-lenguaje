# Todas las órdenes incorporadas

Esta lista se genera desde `nucleo/palabras.js` con `node herramientas/referencia.mjs`. En la consola, `ene ayuda redondear` muestra la ayuda de una orden.

## Hablar

| Orden | Qué hace | También en Python |
|---|---|---|
| `preguntar mensaje` | Hace una pregunta y devuelve lo que la persona escribe. | sí |
| `preguntar_numero mensaje` | Pregunta y devuelve un número. Insiste si no escriben uno. | sí |

## Texto

| Orden | Qué hace | También en Python |
|---|---|---|
| `mayusculas texto` | Convierte a MAYÚSCULAS. | sí |
| `minusculas texto` | Convierte a minúsculas. | sí |
| `reemplazar texto, viejo, nuevo` | Cambia todas las apariciones de un texto por otro. | sí |
| `separar texto, separador` | Parte un texto y devuelve una lista. | sí |
| `unir lista, separador` | Junta una lista en un solo texto. | sí |
| `recortar texto, desde, hasta` | Devuelve un trozo del texto. La primera letra es la 1. | sí |
| `limpiar_espacios texto` | Quita los espacios de los extremos. | sí |
| `como_texto valor` | Convierte cualquier valor en texto. | sí |
| `como_numero texto` | Convierte un texto en número. | sí |

## Números

| Orden | Qué hace | También en Python |
|---|---|---|
| `redondear numero, decimales` | Redondea. Los decimales son opcionales. | sí |
| `raiz numero` | Raíz cuadrada. | sí |
| `absoluto numero` | Quita el signo negativo. | sí |
| `azar desde, hasta` | Número entero al azar, incluyendo los extremos. | sí |
| `minimo lista o números` | El menor valor. | sí |
| `maximo lista o números` | El mayor valor. | sí |
| `suma lista` | Suma todos los números de una lista. | sí |
| `promedio lista` | Promedio de una lista. | sí |
| `seno grados` | Seno de un ángulo en grados. | sí |
| `coseno grados` | Coseno de un ángulo en grados. | sí |

## Listas y fichas

| Orden | Qué hace | También en Python |
|---|---|---|
| `longitud lista o texto` | Cuántos elementos o letras hay. | sí |
| `ordenar_lista lista, campo` | Devuelve la lista ordenada. El campo es opcional, para fichas. | sí |
| `invertir lista` | Devuelve la lista al revés. | sí |
| `mezclar lista` | Devuelve la lista en orden aleatorio. | sí |
| `elegir lista` | Devuelve un elemento al azar. | sí |
| `numeros desde, hasta` | Crea una lista de números seguidos. | sí |
| `filtrar lista, funcion` | Se queda con los elementos que cumplen la función. | sí |
| `transformar lista, funcion` | Aplica una función a cada elemento. | sí |
| `claves ficha` | Los nombres de los datos de una ficha. | sí |
| `posicion lista, valor` | En qué lugar está un valor. Devuelve 0 si no está. | sí |

## Pantalla web

| Orden | Qué hace | También en Python |
|---|---|---|
| `ventana titulo, color` | Pone título y color de fondo a la aplicación. | no |
| `titulo texto` | Un título grande. | no |
| `subtitulo texto` | Un título mediano. | no |
| `texto texto` | Un párrafo. | no |
| `boton texto, color` | Un botón. Se completa con «al pulsar». | no |
| `campo etiqueta` | Una casilla para escribir. Su contenido está en .valor | no |
| `campo_numero etiqueta, inicial` | Una casilla para números. | no |
| `casilla etiqueta` | Una casilla de verificación. .valor es verdadero o falso. | no |
| `opciones etiqueta, lista` | Una lista desplegable. | no |
| `imagen direccion, descripcion` | Muestra una imagen. | no |
| `enlace texto, direccion` | Un enlace a otra página. | no |
| `mostrar_tabla lista de fichas` | Dibuja una tabla con los datos. | no |
| `grafico tipo, datos, titulo` | Gráfico de "barras", "lineas" o "torta". | no |
| `limpiar panel` | Vacía un panel, o toda la pantalla. | no |
| `aviso texto` | Un mensaje que aparece y se va. | no |

## Dibujo 2D

| Orden | Qué hace | También en Python |
|---|---|---|
| `lienzo ancho, alto, color` | Prepara una hoja para dibujar. | no |
| `circulo x, y, radio, color` | Dibuja un círculo. | no |
| `rectangulo x, y, ancho, alto, color` | Dibuja un rectángulo. | no |
| `linea x1, y1, x2, y2, color` | Dibuja una línea. | no |
| `letrero x, y, texto, color` | Escribe sobre el lienzo. | no |
| `borrar_lienzo` | Limpia el lienzo. | no |
| `avanzar pasos` | El lápiz avanza dibujando. | no |
| `retroceder pasos` | El lápiz retrocede. | no |
| `girar grados` | El lápiz gira a la derecha. Negativo: a la izquierda. | no |
| `ir_a x, y` | Mueve el lápiz sin dibujar. | no |
| `color_lapiz color` | Cambia el color del lápiz. | no |
| `grosor_lapiz grosor` | Cambia el grosor del lápiz. | no |
| `subir_lapiz` | Deja de dibujar al avanzar. | no |
| `bajar_lapiz` | Vuelve a dibujar al avanzar. | no |

## Mundo 3D

| Orden | Qué hace | También en Python |
|---|---|---|
| `escena color de fondo` | Abre un mundo 3D. Arrástralo para girar la vista. | no |
| `cubo lado, color` | Un cubo. | no |
| `caja ancho, alto, fondo, color` | Una caja con las medidas que quieras. | no |
| `esfera radio, color` | Una esfera. | no |
| `cilindro radio, alto, color` | Un cilindro. | no |
| `cono radio, alto, color` | Un cono. | no |
| `piramide base, alto, color` | Una pirámide. | no |
| `rosquilla radio, grosor, color` | Un toroide, como una dona. | no |
| `piso tamaño, color` | Un suelo plano. | no |
| `mover objeto, x, y, z` | Coloca un objeto en una posición. | no |
| `rotar objeto, x, y, z` | Suma grados de giro en cada eje. | no |
| `escalar objeto, factor` | Agranda o encoge un objeto. | no |
| `camara x, y, z` | Desde dónde se mira la escena. | no |

## Tiempo, red y archivos

| Orden | Qué hace | También en Python |
|---|---|---|
| `esperar segundos` | Hace una pausa. | sí |
| `fecha` | La fecha de hoy. | sí |
| `hora` | La hora actual. | sí |
| `pedir direccion` | Trae datos de una dirección de internet (API). | sí |
| `a_json valor` | Convierte un valor a texto JSON. | sí |
| `de_json texto` | Convierte texto JSON en listas y fichas. | sí |
| `leer_archivo ruta` | Lee un archivo de texto. Solo en la consola. | sí |
| `escribir_archivo ruta, texto` | Escribe un archivo de texto. Solo en la consola. | sí |
