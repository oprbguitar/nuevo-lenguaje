# Perfil del proyecto

| Campo | Valor |
|---|---|
| Propósito | Aprender y crear programas pequeños escribiendo en español |
| Usuarios | Personas de habla hispana sin experiencia, desde los 9 o 10 años; quienes enseñan |
| Responsable | Pierre R. Boss (oprbguitar) |
| Etapa | Prototipo público, versión 0.2 (criticidad L0) |
| Distribución | Página estática pública; portal local y consola para Windows, Linux y Mac |
| Tecnología | JavaScript sin dependencias; Node.js 22.13 o posterior |
| Usuarios y tráfico | Sin medir. La página no tiene analítica |
| Licencia | MIT |

## Capacidades

| Capacidad | Estado | Nota |
|---|---|---|
| Lenguaje, bloques, misiones y exportaciones | En uso | En la página y en el portal local |
| Bases de datos | En uso | Navegador en la página; SQLite en el portal y la consola |
| Inteligencia artificial | Apagada al inicio | La activa cada persona en su equipo, con su clave o un modelo local |
| Cuentas, pagos y analítica | No aplica | El producto no los necesita |
| Contenedores y microservicios | No aplica | Basta un proceso local y archivos estáticos |

## Datos

- **Página pública:** no pide datos personales ni usa cookies. El código, el tema, el idioma y las bases creadas quedan en el almacenamiento del navegador de cada persona.
- **Terceros:** las tipografías se cargan desde Google Fonts y la página se sirve con Cloudflare; ambos reciben la dirección IP de la visita. Un programa que use `pedir` se conecta con la dirección que indique.
- **IA:** solo en el portal local. Se envía al servicio elegido el pedido o el programa que la persona consulta.
- **Público infantil:** si se incorporan cuentas, analítica o contenido compartido, hay que revisar antes la privacidad de menores.
