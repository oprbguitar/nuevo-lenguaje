// Sección del administrador. Ocultar no es proteger: cada orden exige el permiso del portal en el servidor.
import { di } from './navegacion.js';
import { esc, REPO } from './guia.js';

export function pintarAdministrar(caja, { servidor, alConectar, alApagar }) {
  if (!servidor) {
    caja.innerHTML = `<h2>${di(['Administrador', 'Administrator'])}</h2>
      <p>${di(['Esta sección controla el portal que cada persona enciende en su propio equipo. La página pública no tiene servidor, cuentas ni datos que administrar.', 'This section controls the portal each person runs on their own computer. The public page has no server, accounts or data to manage.'])}</p>
      <div class="fila-acciones"><a class="boton primario" href="#taller">${di(['Ir al taller', 'Go to the workshop'])}</a></div>
      <details class="soy-admin"><summary>${di(['Soy el administrador', 'I am the administrator'])}</summary><p>${di(['Descarga Eñe, enciende el portal en tu equipo y abre allí esta misma sección:', 'Download Eñe, turn on the portal on your computer and open this same section there:'])}</p><pre>${esc(`git clone ${REPO}.git\ncd nuevo-lenguaje\nnode consola/ene.mjs portal encender`)}</pre><p><a href="#guia/portal">${di(['Cómo encender y apagar el portal', 'How to turn the portal on and off'])}</a></p></details>`;
    return;
  }
  const ia = servidor.ia, fila = (a, b) => `<tr><th scope="row">${a}</th><td>${b}</td></tr>`;
  caja.innerHTML = `<h2>${di(['Administrador', 'Administrator'])}</h2>
    <p>${di(['Este portal solo atiende a este equipo. Quien lo usa aquí es su administrador.', 'This portal only serves this computer. Whoever uses it here is its administrator.'])}</p>
    <table class="tabla estado"><tbody>${fila(di(['Portal', 'Portal']), `${di(['Encendido en', 'On at'])} ${esc(location.host)}`)}${fila(di(['Versión', 'Version']), esc(servidor.version))}${fila(di(['Inteligencia artificial', 'Artificial intelligence']), ia.lista ? `${di(['Conectada', 'Connected'])}: ${esc(ia.proveedor)} ${esc(ia.modelo)}` : di(['Sin conectar', 'Not connected']))}${fila(di(['Bases de datos', 'Databases']), `<code>datos/</code> ${di(['en la carpeta del proyecto', 'in the project folder'])}`)}${fila(di(['Clave de la IA', 'AI key']), di(['Se guarda solo en este equipo y nunca llega al navegador', 'Stored only on this computer; it never reaches the browser']))}</tbody></table>
    <div class="fila-acciones"><button type="button" class="boton primario" id="admin-ia">${ia.lista ? di(['Cambiar la IA', 'Change the AI']) : di(['Conectar IA', 'Connect AI'])}</button><button type="button" class="boton peligro" id="admin-apagar">${di(['Apagar el portal', 'Turn the portal off'])}</button></div>`;
  caja.querySelector('#admin-ia').onclick = alConectar; caja.querySelector('#admin-apagar').onclick = alApagar;
}
