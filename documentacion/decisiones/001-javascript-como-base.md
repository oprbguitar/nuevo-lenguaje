# 001. Traducir a JavaScript

**Estado:** aceptada · 23 de diciembre de 2026

**Contexto.** El lenguaje debe funcionar en la web y en el escritorio, mostrar resultados de inmediato y no exigir instalaciones complejas.

| Opción | A favor | En contra |
|---|---|---|
| Intérprete propio | Control total | Más lento y sin web directa |
| Compilador con Rust, Zig o LLVM | Programas muy rápidos | Instalación y mantenimiento mayores |
| **Traducir a JavaScript** | Ya está en todos los navegadores y sistemas | No alcanza a un lenguaje nativo en cálculo intenso |

**Decisión.** El mismo árbol se traduce a JavaScript, que cubre todo el lenguaje; a Python, para lógica y datos; y a WebAssembly, para funciones numéricas.

**Revisar si** se necesitan cálculos intensos fuera de WebAssembly o un ejecutable independiente.
