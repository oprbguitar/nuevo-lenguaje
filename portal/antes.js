// Se ejecuta antes del primer pintado: aplica el tema y el menú guardados para que la página no salte.
(function () {
  var leer = function (k) { try { return JSON.parse(localStorage.getItem('ene:' + k)); } catch (e) { return null; } };
  var pide = function (q) { return matchMedia(q).matches; };
  var tema = leer('tema'), menu = leer('menu'), d = document.documentElement.dataset;
  if (['claro', 'oscuro', 'pastel', 'contraste-claro', 'contraste-oscuro'].indexOf(tema) < 0) tema = pide('(prefers-contrast: more)') ? (pide('(prefers-color-scheme: dark)') ? 'contraste-oscuro' : 'contraste-claro') : 'claro';
  // Sin preferencia guardada, el menú empieza compacto si la pantalla no alcanza para él y las tres zonas del taller.
  if (menu !== 'completo' && menu !== 'compacto') menu = innerWidth < 1440 ? 'compacto' : 'completo';
  d.tema = tema; d.menu = menu;
})();
