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

test('CA-01 crea una reserva válida y responde 201 con la reserva y su id', async () => {
  const { res, cuerpo } = await reservar({
    salaId: 1,
    fecha: '2030-06-18',
    horaInicio: '10:00',
    horaFin: '11:00',
    nombre: 'Ana Pérez',
    correo: 'ana@ejemplo.com',
    asistentes: 4,
  });
  assert.strictEqual(res.status, 201);
  assert.deepStrictEqual(cuerpo, {
    id: 1,
    salaId: 1,
    fecha: '2030-06-18',
    horaInicio: '10:00',
    horaFin: '11:00',
    nombre: 'Ana Pérez',
    correo: 'ana@ejemplo.com',
    asistentes: 4,
  });
});

test('CA-02 rechaza una reserva superpuesta con 409', async () => {
  const existente = await reservar({
    salaId: 1,
    fecha: '2030-06-18',
    horaInicio: '10:00',
    horaFin: '11:00',
    nombre: 'Ana Pérez',
    correo: 'ana@ejemplo.com',
    asistentes: 4,
  });
  assert.strictEqual(existente.res.status, 201);

  const { res, cuerpo } = await reservar({
    salaId: 1,
    fecha: '2030-06-18',
    horaInicio: '10:30',
    horaFin: '11:30',
    nombre: 'Bruno Díaz',
    correo: 'bruno@ejemplo.com',
    asistentes: 2,
  });
  assert.strictEqual(res.status, 409);
  assert.deepStrictEqual(cuerpo, { error: 'La reserva se superpone con otra' });
});

test('CA-03 permite una reserva que empieza justo cuando termina otra', async () => {
  const existente = await reservar({
    salaId: 1,
    fecha: '2030-06-18',
    horaInicio: '10:00',
    horaFin: '11:00',
    nombre: 'Ana Pérez',
    correo: 'ana@ejemplo.com',
    asistentes: 4,
  });
  assert.strictEqual(existente.res.status, 201);

  const { res, cuerpo } = await reservar({
    salaId: 1,
    fecha: '2030-06-18',
    horaInicio: '11:00',
    horaFin: '12:00',
    nombre: 'Carla Gómez',
    correo: 'carla@ejemplo.com',
    asistentes: 2,
  });
  assert.strictEqual(res.status, 201);
  assert.deepStrictEqual(cuerpo, {
    id: 2,
    salaId: 1,
    fecha: '2030-06-18',
    horaInicio: '11:00',
    horaFin: '12:00',
    nombre: 'Carla Gómez',
    correo: 'carla@ejemplo.com',
    asistentes: 2,
  });
});

test('CA-04 rechaza asistentes que superan la capacidad con 400', async () => {
  const { res, cuerpo } = await reservar({
    salaId: 3,
    fecha: '2030-06-18',
    horaInicio: '10:00',
    horaFin: '11:00',
    nombre: 'Diego Ruiz',
    correo: 'diego@ejemplo.com',
    asistentes: 5,
  });
  assert.strictEqual(res.status, 400);
  assert.deepStrictEqual(cuerpo, { error: 'Los asistentes superan la capacidad de la sala' });
});

test('CA-05 rechaza una reserva de menos de 30 minutos con 400', async () => {
  const { res, cuerpo } = await reservar({
    salaId: 2,
    fecha: '2030-06-18',
    horaInicio: '10:00',
    horaFin: '10:20',
    nombre: 'Elena Castro',
    correo: 'elena@ejemplo.com',
    asistentes: 3,
  });
  assert.strictEqual(res.status, 400);
  assert.deepStrictEqual(cuerpo, { error: 'La reserva debe durar entre 30 minutos y 8 horas' });
});

test('CA-06 rechaza una reserva fuera del horario permitido con 400', async () => {
  const { res, cuerpo } = await reservar({
    salaId: 4,
    fecha: '2030-06-23',
    horaInicio: '08:00',
    horaFin: '09:00',
    nombre: 'Facundo Silva',
    correo: 'facundo@ejemplo.com',
    asistentes: 3,
  });
  assert.strictEqual(res.status, 400);
  assert.deepStrictEqual(cuerpo, { error: 'La reserva debe estar dentro del horario permitido' });
});
