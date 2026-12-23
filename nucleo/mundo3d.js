// Dibuja una Escena con WebGL puro. Arrastrar gira, la rueda acerca, las flechas también funcionan.
import { malla, matriz } from './escena3d.js';
import { color, aRGB } from './colores.js';

const VERTICE = `attribute vec3 p; attribute vec3 n; uniform mat4 m; uniform mat4 vp; varying vec3 vn; varying vec3 vp3;
void main(){ vec4 w = m * vec4(p,1.0); vp3 = w.xyz; vn = mat3(m) * n; gl_Position = vp * w; }`;
const PIXEL = `precision mediump float; varying vec3 vn; varying vec3 vp3; uniform vec3 c; uniform vec3 ojo;
void main(){ vec3 n = normalize(vn); vec3 l = normalize(vec3(0.5,0.9,0.65)); vec3 v = normalize(ojo - vp3);
 float d = max(dot(n,l),0.0); float cielo = 0.5 + 0.5*n.y; float brillo = pow(max(dot(n,normalize(l+v)),0.0),42.0)*0.22;
 vec3 x = c*(0.30 + 0.22*cielo + 0.62*d) + brillo; gl_FragColor = vec4(x,1.0); }`;

const mult = (a, b) => { const r = new Array(16).fill(0); for (let c = 0; c < 4; c++) for (let f = 0; f < 4; f++) for (let k = 0; k < 4; k++) r[c * 4 + f] += a[k * 4 + f] * b[c * 4 + k]; return r; };
const perspectiva = (g, asp, a, b) => { const f = Math.min(1, asp) / Math.tan(g / 2); return [f / asp, 0, 0, 0, 0, f, 0, 0, 0, 0, (b + a) / (a - b), -1, 0, 0, 2 * a * b / (a - b), 0]; };
function mirar(o, c) {
  const n = v => { const l = Math.hypot(...v) || 1; return v.map(x => x / l); }, x = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], d = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const z = n(o.map((v, i) => v - c[i])), s = n(x([0, 1, 0], z)), u = x(z, s);
  return [s[0], u[0], z[0], 0, s[1], u[1], z[1], 0, s[2], u[2], z[2], 0, -d(s, o), -d(u, o), -d(z, o), 1];
}

export function montar3D(escena, lienzo) {
  const gl = lienzo.getContext('webgl', { antialias: true, preserveDrawingBuffer: true });
  if (!gl) return null;
  const sombra = (t, s) => { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); return h; };
  const pr = gl.createProgram(); gl.attachShader(pr, sombra(gl.VERTEX_SHADER, VERTICE)); gl.attachShader(pr, sombra(gl.FRAGMENT_SHADER, PIXEL)); gl.linkProgram(pr); gl.useProgram(pr);
  const U = Object.fromEntries(['m', 'vp', 'c', 'ojo'].map(k => [k, gl.getUniformLocation(pr, k)])), A = { p: gl.getAttribLocation(pr, 'p'), n: gl.getAttribLocation(pr, 'n') };
  gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE); gl.enableVertexAttribArray(A.p); gl.enableVertexAttribArray(A.n);
  const mallas = new Map();
  const bufer = (t, d) => { const b = gl.createBuffer(); gl.bindBuffer(t, b); gl.bufferData(t, d, gl.STATIC_DRAW); return b; };
  const traer = o => {
    const k = `${o.forma}|${o.medidas}`;
    if (!mallas.has(k)) { const g = malla(o.forma, o.medidas); mallas.set(k, { p: bufer(gl.ARRAY_BUFFER, new Float32Array(g.pos)), n: bufer(gl.ARRAY_BUFFER, new Float32Array(g.nor)), i: bufer(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(g.ind)), t: g.ind.length }); }
    return mallas.get(k);
  };
  let az = 0.6, el = 0.45, dist = 11, ultima = null, vivo = true;
  function dibujar() {
    if (!vivo) return;
    if (escena.camara && escena.camara !== ultima) { ultima = escena.camara; const [x, y, z] = ultima; dist = Math.max(0.5, Math.hypot(x, y, z)); el = Math.asin(Math.max(-1, Math.min(1, y / dist))); az = Math.atan2(x, z); }
    const dpr = Math.min(2, globalThis.devicePixelRatio || 1), w = Math.round(lienzo.clientWidth * dpr), h = Math.round(lienzo.clientHeight * dpr);
    if (w && h && (lienzo.width !== w || lienzo.height !== h)) { lienzo.width = w; lienzo.height = h; }
    gl.viewport(0, 0, lienzo.width, lienzo.height); gl.clearColor(...aRGB(color(escena.fondo, '#dbe4ec')), 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    const ojo = [dist * Math.cos(el) * Math.sin(az), dist * Math.sin(el), dist * Math.cos(el) * Math.cos(az)];
    gl.uniformMatrix4fv(U.vp, false, mult(perspectiva(0.8, lienzo.width / lienzo.height || 1, 0.1, 400), mirar(ojo, [0, 0, 0]))); gl.uniform3fv(U.ojo, ojo);
    for (const o of escena.objetos) {
      if (!o.visible) continue;
      const g = traer(o); gl.uniformMatrix4fv(U.m, false, matriz(o)); gl.uniform3fv(U.c, aRGB(color(o.color)));
      gl.bindBuffer(gl.ARRAY_BUFFER, g.p); gl.vertexAttribPointer(A.p, 3, gl.FLOAT, false, 0, 0); gl.bindBuffer(gl.ARRAY_BUFFER, g.n); gl.vertexAttribPointer(A.n, 3, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, g.i); gl.drawElements(gl.TRIANGLES, g.t, gl.UNSIGNED_SHORT, 0);
    }
    requestAnimationFrame(dibujar);
  }
  const girar = (dx, dy) => { az -= dx; el = Math.max(-1.5, Math.min(1.5, el + dy)); };
  lienzo.addEventListener('pointerdown', e => lienzo.setPointerCapture(e.pointerId));
  lienzo.addEventListener('pointermove', e => { if (e.buttons) girar(e.movementX * 0.008, e.movementY * 0.008); });
  lienzo.addEventListener('wheel', e => { e.preventDefault(); dist = Math.max(1, Math.min(150, dist * (1 + e.deltaY * 0.001))); }, { passive: false });
  lienzo.addEventListener('keydown', e => { const k = { ArrowLeft: [-0.1, 0], ArrowRight: [0.1, 0], ArrowUp: [0, 0.1], ArrowDown: [0, -0.1] }[e.key]; if (k) { girar(...k); e.preventDefault(); } if (e.key === '+') dist *= 0.9; if (e.key === '-') dist *= 1.1; });
  dibujar();
  return { cerrar() { vivo = false; }, dibujar };
}
