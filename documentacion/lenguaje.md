# El lenguaje Eñe, paso a paso

Un programa se lee de arriba abajo, una orden por línea. Lo que abre un grupo (`si`, `repetir`, `funcion`…) se cierra con `fin`. Las tildes y las mayúsculas de las órdenes son opcionales: `función` y `funcion` valen igual. Los archivos terminan en `.ene`.

## Valores y nombres

```text
nombre = "Lucía"          # texto
edad = 10                 # número, con punto decimal: 9.5
socia = verdadero         # verdadero o falso
vacio = nada
colores = ["rojo", "azul"]            # lista
persona = {nombre: "Lucía", edad: 10} # ficha

mostrar "{nombre} cumplirá {edad + 1}"
mostrar colores[1]        # rojo: se cuenta desde 1
mostrar persona.nombre
sumar 5 a edad
```

Operaciones: `+ - * / ^`, `mod` (resto), `es`, `no es`, `> < >= <=`, `contiene`, `y`, `o`, `no`.

## Hablar con la persona

```text
nombre = preguntar "¿Cómo te llamas?"
edad = preguntar_numero "¿Cuántos años tienes?"
```

## Decidir

```text
si edad >= 18
  mostrar "Mayor de edad"
sino si edad >= 12
  mostrar "Adolescente"
sino
  mostrar "Niñez"
fin
```

## Repetir

```text
repetir 3 veces
  mostrar "¡Vamos!"
fin

para i desde 10 hasta 0 paso -2
  mostrar i
fin

para cada color en colores
  mostrar color
fin

mientras edad < 20
  sumar 1 a edad
fin
```

`romper` sale del ciclo y `continuar` pasa a la vuelta siguiente.

## Listas

```text
agregar "verde" a colores
quitar "rojo" de colores
mostrar longitud(colores), ordenar_lista(colores)
```

## Funciones y moldes

```text
funcion area(base, altura)
  devolver base * altura / 2
fin

molde Gato(nombre, vidas)
  funcion caer()
    mi.vidas = mi.vidas - 1
  fin
fin

michi = nuevo Gato("Michi", 7)
michi.caer()
mostrar area(4, 3), michi.vidas
```

Un **molde** es lo que otros lenguajes llaman clase; `mi` es el propio objeto.

## Errores controlados

```text
intentar
  mostrar colores[99]
si falla con problema
  mostrar "Algo salió mal: {problema}"
fin
```

## Pantallas

```text
ventana "Contador"
titulo "Contador"
cuenta = 0
numero = texto "0"
mas = boton "Sumar"

al pulsar mas
  sumar 1 a cuenta
  cambiar numero a cuenta
fin
```

`fila` y `panel` agrupan elementos; `dentro de panel` agrega cosas más tarde. Con `cada 2 segundos` y `cada cuadro` algo se repite con el tiempo.

## Bases de datos

```text
conectar base "escuela.db"    # opcional; sin esto, vive en la memoria
crear tabla notas con alumno texto, nota numero, aprobado logico

guardar en notas {alumno: "Ana", nota: 17, aprobado: verdadero}
mejores = buscar en notas donde nota > 14 ordenar por nota descendente
una = buscar uno en notas donde alumno es "Ana"
mostrar contar en notas
actualizar notas donde alumno es "Ana" con {nota: 18}
borrar de notas donde nota < 5
```

Cada fila recibe un `id`. Los valores viajan separados de la consulta, así que un texto malicioso no puede alterarla.

| Dónde | Con `.json` | Con `.db` |
|---|---|---|
| Consola | archivo JSON | archivo SQLite |
| Portal local | navegador | archivo SQLite en `datos/` |
| Página pública y programas exportados | navegador | navegador |

## 3D

```text
escena "noche"
camara 6, 5, 8
piso 10, "pasto"
torre = caja 1, 4, 1, "gris"
mover torre, 0, 2, 0

cada cuadro
  rotar torre, 0, 1, 0
fin
```

## Inteligencia artificial y otros lenguajes

```text
mostrar consultar ia "Explica la fotosíntesis en una frase"
datos = pedir("https://ejemplo.com/datos.json")
```

Un trozo de otro lenguaje va entre `codigo` y `fin codigo`:

```text
codigo javascript
  mostrar(Math.max(3, 8));
fin codigo
```

`codigo python` funciona en la consola, con Python instalado. `usar javascript "node:os" como sistema` trae un módulo de Node, y `usar "otro.ene"` reúne varios archivos.

Consulta también [todas las órdenes](ordenes.md) y la guía interactiva del portal, donde cada ejemplo se puede ejecutar.
