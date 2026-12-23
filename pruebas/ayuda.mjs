import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { compilar } from '../nucleo/compilar.js';
import { crearEntorno, correr } from '../nucleo/ejecucion.js';
import { MotorMemoria } from '../nucleo/datos.js';
import { buscarPython } from '../consola/nodo.mjs';

export const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const temporal = () => fs.mkdtempSync(path.join(os.tmpdir(), 'ene-'));
/** Ejecuta código Eñe con un anfitrión de prueba. Devuelve { salida, error, sql }. */
export async function ejecutar(fuente, { respuestas = [], motor = new MotorMemoria() } = {}) {
  const r = { salida: [], error: null, sql: [] };
  const anfitrion = { mostrar: t => r.salida.push(t), error: e => { r.error = e; }, preguntar: async () => respuestas.shift() ?? '', ia: async p => `eco: ${p}`, sql: s => r.sql.push(s), motor: async () => motor, paso() {}, escena() {} };
  const $ = crearEntorno(anfitrion); await correr(compilar(fuente).javascript(), $, anfitrion); return r;
}
export const python = buscarPython();
export function correrPython(codigo) {
  const d = temporal(), a = path.join(d, 'p.py'); fs.writeFileSync(a, codigo, 'utf8');
  const r = spawnSync(python, ['-I', '-X', 'utf8', a], { encoding: 'utf8', cwd: d }); fs.rmSync(d, { recursive: true, force: true }); return r;
}
export const leer = (...p) => fs.readFileSync(path.join(RAIZ, ...p), 'utf8');
