const test = require('node:test');
const assert = require('node:assert');
const { crearApp } = require('../src/app');
const { limpiarReservas } = require('../src/reservas');

// Levanta la app en un puerto libre para cada archivo de pruebas.
let servidor;
let base;
test.before(async () => {
  servidor = crearApp().listen(0, '127.0.0.1');
  await new Promise((listo) => servidor.once('listening', listo));
  base = `http://127.0.0.1:${servidor.address().port}`;
});
test.after(() => servidor.close());
test.beforeEach(() => limpiarReservas());

async function reservar(datos) {
  const res = await fetch(`${base}/api/reservas`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(datos),
  });
  return { res, cuerpo: await res.json() };
}

async function consultar(salaId, fecha) {
  const params = new URLSearchParams();
  if (salaId !== undefined) params.set('salaId', salaId);
  if (fecha !== undefined) params.set('fecha', fecha);
  const res = await fetch(`${base}/api/reservas?${params}`);
  return { res, cuerpo: await res.json() };
}

test('CA-01 lista las reservas del día de una sala ordenadas por horaInicio y sin correo', async () => {
  const creadas = [
    await reservar({
      salaId: 1,
      fecha: '2030-06-18',
      horaInicio: '14:00',
      horaFin: '15:00',
      nombre: 'Ana Pérez',
      correo: 'ana@ejemplo.com',
      asistentes: 4,
    }),
    await reservar({
      salaId: 1,
      fecha: '2030-06-18',
      horaInicio: '10:00',
      horaFin: '11:00',
      nombre: 'Bruno Díaz',
      correo: 'bruno@ejemplo.com',
      asistentes: 2,
    }),
    await reservar({
      salaId: 2,
      fecha: '2030-06-18',
      horaInicio: '09:00',
      horaFin: '10:00',
      nombre: 'Carla Gómez',
      correo: 'carla@ejemplo.com',
      asistentes: 3,
    }),
    await reservar({
      salaId: 1,
      fecha: '2030-06-19',
      horaInicio: '10:00',
      horaFin: '11:00',
      nombre: 'Diego Ruiz',
      correo: 'diego@ejemplo.com',
      asistentes: 3,
    }),
  ];
  for (const creada of creadas) assert.strictEqual(creada.res.status, 201);

  const { res, cuerpo } = await consultar(1, '2030-06-18');
  assert.strictEqual(res.status, 200);
  assert.deepStrictEqual(cuerpo, [
    {
      id: 2,
      salaId: 1,
      fecha: '2030-06-18',
      horaInicio: '10:00',
      horaFin: '11:00',
      nombre: 'Bruno Díaz',
      asistentes: 2,
    },
    {
      id: 1,
      salaId: 1,
      fecha: '2030-06-18',
      horaInicio: '14:00',
      horaFin: '15:00',
      nombre: 'Ana Pérez',
      asistentes: 4,
    },
  ]);
});

test('CA-02 devuelve un arreglo vacío si la sala no tiene reservas ese día', async () => {
  const { res, cuerpo } = await consultar(4, '2030-06-18');
  assert.strictEqual(res.status, 200);
  assert.deepStrictEqual(cuerpo, []);
});

test('CA-03 responde 404 si la sala no existe', async () => {
  const { res, cuerpo } = await consultar(99, '2030-06-18');
  assert.strictEqual(res.status, 404);
  assert.deepStrictEqual(cuerpo, { error: 'La sala no existe' });
});

test('CA-04 responde 400 si falta la fecha', async () => {
  const { res, cuerpo } = await consultar(1);
  assert.strictEqual(res.status, 400);
  assert.deepStrictEqual(cuerpo, { error: 'Faltan datos obligatorios' });
});

test('CA-05 responde 400 si la fecha tiene formato inválido', async () => {
  const { res, cuerpo } = await consultar(1, '18-06-2030');
  assert.strictEqual(res.status, 400);
  assert.deepStrictEqual(cuerpo, { error: 'Faltan datos obligatorios' });
});

test('CA-06 responde 400 si la fecha no existe en el calendario', async () => {
  const { res, cuerpo } = await consultar(1, '2030-02-30');
  assert.strictEqual(res.status, 400);
  assert.deepStrictEqual(cuerpo, { error: 'Faltan datos obligatorios' });
});
