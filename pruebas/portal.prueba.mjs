import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { spawn, spawnSync } from 'node:child_process';
import { RAIZ, temporal } from './ayuda.mjs';

const d = temporal(); let hijo, base, token, falsa, recibido, contesta;
const pedir = (ruta, datos, cab = {}) => fetch(base + ruta, datos === undefined ? { headers: cab, redirect: 'manual' } : { method: 'POST', headers: { 'x-ene-token': token, ...cab }, body: JSON.stringify(datos) });
const env = { ...process.env, ENE_ESTADO: path.join(d, 'estado.json'), ENE_DATOS: path.join(d, 'datos'), ENE_CONFIG_IA: path.join(d, 'ia.json'), ENE_PUERTO: '5990', ANTHROPIC_API_KEY: '', OPENAI_API_KEY: '' };
before(async () => {
  hijo = spawn(process.execPath, ['servidor/portal.mjs'], { cwd: RAIZ, env, stdio: ['ignore', 'pipe', 'inherit'] });
  base = await new Promise(ok => hijo.stdout.on('data', x => { const m = /(http:\/\/localhost:\d+)/.exec(x); if (m) ok(m[1]); }));
  token = (await (await pedir('/api/estado')).json()).token;
  falsa = http.createServer((req, res) => { let s = ''; req.on('data', x => { s += x; }); req.on('end', () => { recibido = { url: req.url, cab: req.headers, cuerpo: JSON.parse(s) }; const [c, j] = contesta; res.writeHead(c, { 'content-type': 'application/json' }); res.end(JSON.stringify(j)); }); }); await new Promise(ok => falsa.listen(0, '127.0.0.1', ok));
});
after(() => { hijo.kill(); falsa.close(); fs.rmSync(d, { recursive: true, force: true }); });

test('sirve el portal y nada fuera de él', async () => {
  assert.equal((await pedir('/')).headers.get('location'), '/portal/'); assert.equal((await pedir('/portal/')).status, 200);
  for (const r of ['/package.json', '/servidor/ia.mjs', '/config/ia.json', '/portal/%2e%2e/package.json', '/.git/config']) assert.equal((await pedir(r)).status, 404, r);
});
test('sin permiso no hay órdenes', async () => { assert.equal((await pedir('/api/apagar', {}, { 'x-ene-token': 'otro' })).status, 403); assert.equal((await pedir('/api/estado')).status, 200); });
test('rechaza un nombre de servidor ajeno', async () => { const c = await new Promise(ok => http.get({ host: '127.0.0.1', port: new URL(base).port, path: '/api/estado', headers: { host: 'malo.example' } }, r => { r.resume(); ok(r.statusCode); })); assert.equal(c, 403); });
test('base de datos SQLite por el portal', async () => {
  const bd = async op => (await (await pedir('/api/bd', { base: 'prueba.db', op })).json()); await bd({ tipo: 'crear', tabla: 't', columnas: [['a', 'numero']] }); await bd({ tipo: 'insertar', tabla: 't', valor: { a: 7 } }); assert.deepEqual((await bd({ tipo: 'buscar', tabla: 't' })).resultado, [{ id: 1, a: 7 }]);
  assert.equal((await pedir('/api/bd', { base: '../../robo', op: { tipo: 'contar', tabla: 't' } })).status, 400); assert(!fs.existsSync(path.join(d, '..', 'robo.db')));
});
test('IA: Claude y compatible con OpenAI, con un servicio simulado', async () => {
  assert.match((await (await pedir('/api/ia', { pregunta: 'hola' })).json()).error, /no está conectada/);
  const url = `http://127.0.0.1:${falsa.address().port}`;
  await pedir('/api/ia/configurar', { proveedor: 'claude', modelo: 'claude-opus-5-6', url, clave: 'clave-de-prueba' }); contesta = [200, { content: [{ type: 'text', text: 'mostrar 1' }], stop_reason: 'end_turn' }];
  assert.equal((await (await pedir('/api/ia', { pregunta: 'crea algo', tarea: 'crear' })).json()).respuesta, 'mostrar 1'); assert.equal(recibido.url, '/v1/messages'); assert.equal(recibido.cab['x-api-key'], 'clave-de-prueba'); assert.match(recibido.cuerpo.system, /Eñe es un lenguaje/);
  assert(!JSON.stringify(await (await pedir('/api/estado')).json()).includes('clave-de-prueba'), 'la clave no debe llegar al navegador');
  contesta = [401, {}]; assert.match((await (await pedir('/api/ia', { pregunta: 'x' })).json()).error, /clave/);
  await pedir('/api/ia/configurar', { proveedor: 'openai', modelo: 'm', url }); contesta = [200, { choices: [{ message: { content: 'ok' } }] }]; assert.match((await (await pedir('/api/ia', { pregunta: 'x' })).json()).error, /no está conectada/, 'no reutiliza la clave de otro proveedor');
  await pedir('/api/ia/configurar', { proveedor: 'openai', modelo: 'm', url, clave: 'otra' }); assert.equal((await (await pedir('/api/ia', { pregunta: 'x' })).json()).respuesta, 'ok'); assert.equal(recibido.cab.authorization, 'Bearer otra');
});
test('consola: ejecuta, marca errores y construye', () => {
  const ene = (...a) => spawnSync(process.execPath, [path.join(RAIZ, 'consola', 'ene.mjs'), ...a], { cwd: d, encoding: 'utf8', env }); fs.writeFileSync(path.join(d, 'a.ene'), 'mostrar "hola"\n'); fs.writeFileSync(path.join(d, 'b.ene'), 'mostar 1\n'); fs.writeFileSync(path.join(d, 'c.ene'), 'escena "noche"\nc = cubo 1, "rojo"\n');
  const a = ene('a.ene'); assert.equal(a.stdout.trim(), 'hola'); assert.equal(a.status, 0); const b = ene('b.ene'); assert.equal(b.status, 1); assert.match(b.stderr + b.stdout, /mostrar/);
  assert.equal(ene('construir', 'c.ene', '--para', 'blender').status, 0); assert.match(ene('traducir', 'a.ene', '--a', 'python').stdout, /print/);
});
test('apaga cuando se lo piden', async () => { assert.equal((await pedir('/api/apagar', {})).status, 200); await new Promise(ok => hijo.on('exit', ok)); await assert.rejects(pedir('/api/estado')); });
