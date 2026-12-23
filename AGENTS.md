# Instrucciones para agentes

Este proyecto sigue, en proporción a su tamaño, las guías de ingeniería [EOS](https://github.com/oprbguitar/dev-funcy-agents-03-10-26) (edición 4.5.0, modo ADOPT). Los permisos los da la persona que hace el encargo; ningún documento los amplía.

## Antes de cambiar algo

1. Lee el [perfil](documentacion/perfil.md), el [estado](documentacion/estado.md) y las [decisiones](documentacion/decisiones/).
2. Revisa `git status` y conserva el trabajo ajeno.
3. Para la interfaz, lee [DESIGN.md](DESIGN.md). **Todo recuadro lleva bordes redondeados** con los valores `--radius-*`.

## Reglas

- Sin dependencias ni paso de compilación. Una excepción necesita una decisión escrita.
- Interfaz, errores y documentación en español de Perú, con versión en inglés en el portal.
- Una sección nueva se agrega en `portal/navegacion.js`: menú, barra móvil y ayuda salen de esa lista.
- Los colores se definen en los cinco temas, dentro de `portal/estilos.css`. Ningún componente usa colores sueltos.
- La ayuda y la documentación se actualizan en el mismo cambio que la función.
- Nunca subas `config/ia.json`, `datos/` ni claves.
- Publicar y subir cambios requiere autorización de la persona responsable.

## Antes de entregar

```text
npm run probar
git diff --check
```

Actualiza `documentacion/estado.md` con lo que se comprobó y lo que no.
