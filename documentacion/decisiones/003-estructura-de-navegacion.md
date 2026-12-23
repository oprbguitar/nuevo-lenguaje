# 003. Menú lateral, temas y ayuda

**Estado:** aceptada · 23 de diciembre de 2026

**Contexto.** La navegación era una fila de enlaces. No había temas, ayuda por sección ni un lugar para administrar el portal. El propietario pidió seguir la estructura de sus guías EOS y redondear los recuadros.

**Decisión.** Una lista en `portal/navegacion.js` genera el menú, la barra móvil y la ayuda. Los temas solo cambian valores de color. Se conservan las tres zonas del taller, el hilo con nudos y las direcciones existentes, así los enlaces ya compartidos siguen funcionando.

**Consecuencias.** El menú ocupa espacio: por eso las zonas del taller se adaptan al ancho disponible y no al de la pantalla. La ayuda no se abre sola; un punto la señala hasta el primer uso.
