# Estado del proyecto

Registro único del avance. Actualizado el 23 de diciembre de 2026, versión 0.2.0. Contexto en el [perfil](perfil.md).

## Entregado en 0.2.0

- Menú lateral completo, compacto o en cajón; barra inferior en el celular.
- Cinco temas, dos de alto contraste.
- Ayuda por sección, documentación con búsqueda, solución de problemas y glosario.
- Sección Administrador, con explicación para quien visita la página pública.
- Bordes redondeados en el portal, los programas creados, el logotipo y los gráficos.
- Licencia MIT.

## Requisitos de navegación de EOS

| Requisito | Resultado | Evidencia |
|---|---|---|
| R1 Menú plegable que recuerda la elección | Cumple | Botón y Ctrl + B, revisados en el navegador |
| R2 Cajón por debajo de 900 px | Cumple | Escape y fondo lo cierran y devuelven el foco; sin desborde a 360 px |
| R3 Varios temas y alto contraste | Cumple | Texto con contraste de 4.5:1 o más; 7:1 o más en alto contraste |
| R4 Ayuda siempre accesible | Cumple | Botón fijo en el menú; sigue la sección abierta |
| R5 Documentación siempre accesible | Cumple | Enlace fijo y búsqueda por contenido |
| R6 Administrador | Cumple | Las órdenes exigen permiso en el servidor local (`403` sin él) |
| R7 Grupos según la intención | Cumple | Tres grupos de hasta tres secciones |
| R8 Teclado y lector de pantalla | Parcial | Teclado y nombres revisados; falta un lector de pantalla real |

La diferencia con la guía: entre 900 y 1439 px el menú empieza compacto, para que quepan las tres zonas del taller. La persona puede ampliarlo y se recuerda.

## Pruebas

| Comprobación | Resultado |
|---|---|
| `npm run probar` | Pasa |
| Desborde a 360, 768, 1280 y 1600 px | Pasa |
| IA con un servicio real | Sin ejecutar: requiere una clave |
| Script dentro de Blender | Sin ejecutar |
| Lanzadores de escritorio en Windows, Linux y Mac | Sin ejecutar |
| Arrastrar bloques con el ratón | Sin ejecutar; moverlos con teclado sí funciona |

## Riesgos conocidos

| Riesgo | Gravedad | Tratamiento |
|---|---|---|
| En la consola un `.ene` puede leer archivos y ejecutar JavaScript o Python | Media | Documentado; ejecutar solo programas de confianza |
| Cualquier programa del mismo equipo puede hablar con el portal local | Baja | Solo escucha en `127.0.0.1`, con un permiso nuevo en cada encendido |
| Nombre «Eñe» sin revisión de marca | Baja | Es provisional |

## Volver a una versión anterior

La página es estática: `npx wrangler rollback` recupera la publicación anterior. El código se recupera desde el historial de Git.
