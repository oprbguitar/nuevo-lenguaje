// El mundo 3D como datos puros: sirve para dibujar en el navegador y para exportar a OBJ, STL o Blender.
import { color, aRGB } from './colores.js';

const G = Math.PI / 180;
export class Objeto3D {
  constructor(forma, medidas, c, y = 0) { this.forma = forma; this.medidas = medidas; this.color = c; this.x = 0; this.y = y; this.z = 0; this.giro_x = 0; this.giro_y = 0; this.giro_z = 0; this.escala = 1; this.visible = true; }
}
export class Escena {
  constructor(fondo) { this.fondo = fondo; this.objetos = []; this.camara = null; }
  agregar(o) { this.objetos.push(o); return o; }
}

/** Malla de una forma: vértices, normales e índices de triángulos. */
export function malla(forma, m) {
  const pos = [], nor = [], ind = [];
  const cara = (vs, n) => { const b = pos.length / 3; vs.forEach(v => { pos.push(...v); nor.push(...n); }); for (let i = 1; i < vs.length - 1; i++) ind.push(b, b + i, b + i + 1); };
  const normal = (a, b, c) => { const u = b.map((v, i) => v - a[i]), w = c.map((v, i) => v - a[i]); const n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], l = Math.hypot(...n) || 1; return n.map(v => v / l); };
  const plana = vs => cara(vs, normal(...vs));
  /** Superficie suave a partir de una rejilla de puntos y normales. */
  const rejilla = (nu, nv, f) => {
    const b = pos.length / 3;
    for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { const [p, n] = f(i / nu, j / nv); pos.push(...p); nor.push(...n); }
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = b + i * (nv + 1) + j, c = a + nv + 1; ind.push(a, a + 1, c, a + 1, c + 1, c); }
  };
  const N = 32, TAU = Math.PI * 2;
  if (forma === 'caja') {
    const [x, y, z] = m.map(v => v / 2);
    plana([[-x, -y, z], [x, -y, z], [x, y, z], [-x, y, z]]); plana([[x, -y, -z], [-x, -y, -z], [-x, y, -z], [x, y, -z]]);
    plana([[x, -y, z], [x, -y, -z], [x, y, -z], [x, y, z]]); plana([[-x, -y, -z], [-x, -y, z], [-x, y, z], [-x, y, -z]]);
    plana([[-x, y, z], [x, y, z], [x, y, -z], [-x, y, -z]]); plana([[-x, -y, -z], [x, -y, -z], [x, -y, z], [-x, -y, z]]);
  } else if (forma === 'esfera') {
    rejilla(20, N, (u, v) => { const a = u * Math.PI, b = v * TAU, n = [Math.sin(a) * Math.sin(b), Math.cos(a), Math.sin(a) * Math.cos(b)]; return [n.map(k => k * m[0]), n]; });
  } else if (forma === 'cilindro' || forma === 'cono') {
    const [r, h] = m, arriba = forma === 'cono' ? 0 : r, il = Math.hypot(r - arriba, h);
    rejilla(1, N, (u, v) => { const s = Math.sin(v * TAU), c = Math.cos(v * TAU), k = u ? r : arriba; return [[k * s, u ? -h / 2 : h / 2, k * c], [s * h / il, (r - arriba) / il, c * h / il]]; });
    const aro = Array.from({ length: N }, (_, i) => [Math.sin(i / N * TAU), Math.cos(i / N * TAU)]);
    cara(aro.map(([s, c]) => [r * s, -h / 2, r * c]).reverse(), [0, -1, 0]);
    if (arriba) cara(aro.map(([s, c]) => [r * s, h / 2, r * c]), [0, 1, 0]);
  } else if (forma === 'piramide') {
    const b = m[0] / 2, h = m[1] / 2, p = [0, h, 0], e = [[-b, -h, b], [b, -h, b], [b, -h, -b], [-b, -h, -b]];
    e.forEach((v, i) => plana([v, e[(i + 1) % 4], p])); plana([...e].reverse());
  } else if (forma === 'rosquilla') {
    const [R, r] = m;
    rejilla(N, 18, (u, v) => { const a = u * TAU, b = v * TAU, n = [Math.cos(b) * Math.sin(a), Math.sin(b), Math.cos(b) * Math.cos(a)]; return [[(R + r * Math.cos(b)) * Math.sin(a), r * Math.sin(b), (R + r * Math.cos(b)) * Math.cos(a)], n]; });
    for (let i = 0; i < ind.length; i += 3) [ind[i + 1], ind[i + 2]] = [ind[i + 2], ind[i + 1]];
  }
  return { pos, nor, ind };
}

/** Matriz 4×4 (por columnas) con posición, giros X→Y→Z y escala. */
export function matriz(o) {
  const [a, b, c] = [o.giro_x * G, o.giro_y * G, o.giro_z * G], s = o.escala;
  const [ca, sa, cb, sb, cc, sc] = [Math.cos(a), Math.sin(a), Math.cos(b), Math.sin(b), Math.cos(c), Math.sin(c)];
  return [cc * cb * s, sc * cb * s, -sb * s, 0, (cc * sb * sa - sc * ca) * s, (sc * sb * sa + cc * ca) * s, cb * sa * s, 0, (cc * sb * ca + sc * sa) * s, (sc * sb * ca - cc * sa) * s, cb * ca * s, 0, o.x, o.y, o.z, 1];
}
const aplicar = (m, [x, y, z]) => [0, 1, 2].map(i => m[i] * x + m[4 + i] * y + m[8 + i] * z + m[12 + i]);
const n4 = v => String(Number(v.toFixed(4)) || 0);

function mundo(escena) {
  return escena.objetos.filter(o => o.visible).map((o, k) => {
    const g = malla(o.forma, o.medidas), M = matriz(o), vs = [];
    for (let i = 0; i < g.pos.length; i += 3) vs.push(aplicar(M, g.pos.slice(i, i + 3)));
    return { nombre: `${o.forma}_${k + 1}`, vs, ind: g.ind, rgb: aRGB(color(o.color)) };
  });
}
export function aOBJ(escena) {
  const S = ['# Exportado por Eñe']; let base = 1;
  for (const o of mundo(escena)) {
    S.push(`o ${o.nombre}`); o.vs.forEach(v => S.push(`v ${v.map(n4).join(' ')} ${o.rgb.map(n4).join(' ')}`));
    for (let i = 0; i < o.ind.length; i += 3) S.push(`f ${o.ind[i] + base} ${o.ind[i + 1] + base} ${o.ind[i + 2] + base}`);
    base += o.vs.length;
  }
  return S.join('\n') + '\n';
}
/** STL usa Z hacia arriba, como las impresoras 3D. */
export function aSTL(escena) {
  const S = ['solid ene'];
  for (const o of mundo(escena)) for (let i = 0; i < o.ind.length; i += 3) {
    const t = [0, 1, 2].map(k => { const [x, y, z] = o.vs[o.ind[i + k]]; return [x, -z, y]; });
    const u = t[1].map((v, k) => v - t[0][k]), w = t[2].map((v, k) => v - t[0][k]), n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], l = Math.hypot(...n);
    if (l < 1e-9) continue; // triángulos sin área en los polos
    S.push(` facet normal ${n.map(v => n4(v / l)).join(' ')}`, '  outer loop', ...t.map(v => `   vertex ${v.map(n4).join(' ')}`), '  endloop', ' endfacet');
  }
  return S.join('\n') + '\nendsolid ene\n';
}
/** Script de Python para Blender: mallas editables, materiales, luz y cámara. */
export function aBlender(escena) {
  const cam = escena.camara ?? [6, 5, 8], f = color(escena.fondo, '#dbe4ec');
  const objs = mundo(escena).map(o => ({ nombre: o.nombre, color: [...o.rgb.map(v => Number((v ** 2.2).toFixed(4))), 1], vertices: o.vs.map(([x, y, z]) => [x, -z, y].map(v => Number(n4(v)))), caras: Array.from({ length: o.ind.length / 3 }, (_, i) => o.ind.slice(i * 3, i * 3 + 3)) }));
  return `# Escena creada con Eñe. En Blender: pestaña Scripting > Abrir > Ejecutar.
# O desde la terminal: blender --python escena.py
import bpy
from mathutils import Vector

FONDO = ${JSON.stringify([...aRGB(f).map(v => Number((v ** 2.2).toFixed(4))), 1])}
CAMARA = ${JSON.stringify([cam[0], -cam[2], cam[1]])}
OBJETOS = [
${objs.map(o => `    ("${o.nombre}", ${JSON.stringify(o.color)},\n     ${JSON.stringify(o.vertices)},\n     ${JSON.stringify(o.caras)}),`).join('\n')}
]

coleccion = bpy.data.collections.new("Escena de Eñe")
bpy.context.scene.collection.children.link(coleccion)

for nombre, color, vertices, caras in OBJETOS:
    malla = bpy.data.meshes.new(nombre)
    malla.from_pydata(vertices, [], caras)
    malla.update()
    material = bpy.data.materials.new(nombre)
    material.diffuse_color = color
    material.use_nodes = True
    material.node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value = color
    malla.materials.append(material)
    coleccion.objects.link(bpy.data.objects.new(nombre, malla))

luz = bpy.data.objects.new("Sol", bpy.data.lights.new("Sol", type="SUN"))
luz.data.energy = 3
luz.rotation_euler = (0.7, 0.2, 0.6)
coleccion.objects.link(luz)

camara = bpy.data.objects.new("Camara", bpy.data.cameras.new("Camara"))
camara.location = CAMARA
camara.rotation_euler = (Vector((0, 0, 0)) - Vector(CAMARA)).to_track_quat("-Z", "Y").to_euler()
coleccion.objects.link(camara)
bpy.context.scene.camera = camara

mundo = bpy.context.scene.world or bpy.data.worlds.new("Mundo")
bpy.context.scene.world = mundo
mundo.use_nodes = True
mundo.node_tree.nodes["Background"].inputs[0].default_value = FONDO
print("Escena lista: ${objs.length} objetos")
`;
}
