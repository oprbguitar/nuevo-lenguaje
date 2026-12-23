// Los colores también se dicen en español.
export const COLORES = {
  rojo: '#e03131', azul: '#1c7ed6', verde: '#2f9e44', amarillo: '#fcc419', naranja: '#f76707', morado: '#7048e8', violeta: '#7048e8',
  rosado: '#f06595', rosa: '#f06595', celeste: '#4dabf7', turquesa: '#12b8a6', cian: '#1098ad', marron: '#8b5a2b', negro: '#12181f', blanco: '#ffffff',
  gris: '#868e96', plata: '#ced4da', dorado: '#d4a017', lima: '#94d82d', coral: '#ff7f61', crema: '#fff4dc', vino: '#8c1c3a', noche: '#0f1b2d', arena: '#e3cda4', cielo: '#bfe3f7', pasto: '#69b34c',
};
export function color(c, defecto = '#1098ad') {
  if (c === undefined || c === null) return defecto;
  let k = String(c).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim(), matiz = 0;
  if (k.endsWith(' claro')) { matiz = 0.45; k = k.slice(0, -6); }
  if (k.endsWith(' oscuro')) { matiz = -0.45; k = k.slice(0, -7); }
  const base = COLORES[k] ?? (/^#[0-9a-f]{3}([0-9a-f]{3})?$/.test(k) ? k : null);
  if (!base) return defecto;
  const [r, g, b] = aRGB(base).map(v => Math.round((matiz > 0 ? v + (1 - v) * matiz : v * (1 + matiz)) * 255));
  return '#' + [r, g, b].map(v => v.toString(16).padStart(2, '0')).join('');
}
export function aRGB(hex) {
  const h = hex.length === 4 ? [...hex.slice(1)].map(c => c + c).join('') : hex.slice(1);
  return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
}
