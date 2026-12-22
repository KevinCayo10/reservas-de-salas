const test = require('node:test');
const assert = require('node:assert');
const { crearApp } = require('../src/app');
const { limpiarReservas, reservas } = require('../src/reservas');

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

async function cancelar(id, datos) {
  const res = await fetch(`${base}/api/reservas/${id}`, {
    method: 'DELETE',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(datos),
  });
  return { res, cuerpo: await res.json() };
}

const RESERVA_ANA = {
  salaId: 1,
  fecha: '2030-06-18',
  horaInicio: '10:00',
  horaFin: '11:00',
  nombre: 'Ana Pérez',
  correo: 'ana@ejemplo.com',
  asistentes: 4,
};

test('CA-01 cancela una reserva con el correo correcto y responde 200 con la reserva cancelada', async () => {
  const creada = await reservar(RESERVA_ANA);
  assert.strictEqual(creada.res.status, 201);

  const { res, cuerpo } = await cancelar(1, { correo: 'ana@ejemplo.com' });
  assert.strictEqual(res.status, 200);
  assert.deepStrictEqual(cuerpo, {
    id: 1,
    salaId: 1,
    fecha: '2030-06-18',
    horaInicio: '10:00',
    horaFin: '11:00',
    nombre: 'Ana Pérez',
    asistentes: 4,
  });
});

test('CA-02 la reserva cancelada ya no aparece en la consulta del día', async () => {
  const creada = await reservar(RESERVA_ANA);
  assert.strictEqual(creada.res.status, 201);
  const cancelada = await cancelar(1, { correo: 'ana@ejemplo.com' });
  assert.strictEqual(cancelada.res.status, 200);

  const res = await fetch(`${base}/api/reservas?salaId=1&fecha=2030-06-18`);
  assert.strictEqual(res.status, 200);
  assert.deepStrictEqual(await res.json(), []);
});

test('CA-03 el horario de una reserva cancelada se puede volver a reservar', async () => {
  const creada = await reservar(RESERVA_ANA);
  assert.strictEqual(creada.res.status, 201);
  const cancelada = await cancelar(1, { correo: 'ana@ejemplo.com' });
  assert.strictEqual(cancelada.res.status, 200);

  const { res, cuerpo } = await reservar({
    salaId: 1,
    fecha: '2030-06-18',
    horaInicio: '10:00',
    horaFin: '11:00',
    nombre: 'Bruno Díaz',
    correo: 'bruno@ejemplo.com',
    asistentes: 2,
  });
  assert.strictEqual(res.status, 201);
  assert.deepStrictEqual(cuerpo, {
    id: 2,
    salaId: 1,
    fecha: '2030-06-18',
    horaInicio: '10:00',
    horaFin: '11:00',
    nombre: 'Bruno Díaz',
    correo: 'bruno@ejemplo.com',
    asistentes: 2,
  });
});

test('CA-04 responde 403 si el correo no coincide con la reserva', async () => {
  const creada = await reservar(RESERVA_ANA);
  assert.strictEqual(creada.res.status, 201);

  const { res, cuerpo } = await cancelar(1, { correo: 'bruno@ejemplo.com' });
  assert.strictEqual(res.status, 403);
  assert.deepStrictEqual(cuerpo, { error: 'El correo no coincide con la reserva' });
});

test('CA-05 responde 404 si la reserva no existe', async () => {
  const { res, cuerpo } = await cancelar(99, { correo: 'ana@ejemplo.com' });
  assert.strictEqual(res.status, 404);
  assert.deepStrictEqual(cuerpo, { error: 'La reserva no existe' });
});

test('CA-06 responde 400 si la reserva ya pasó', async () => {
  reservas.push({
    id: 1,
    salaId: 1,
    fecha: '2020-01-01',
    horaInicio: '10:00',
    horaFin: '11:00',
    nombre: 'Ana Pérez',
    correo: 'ana@ejemplo.com',
    asistentes: 4,
  });

  const { res, cuerpo } = await cancelar(1, { correo: 'ana@ejemplo.com' });
  assert.strictEqual(res.status, 400);
  assert.deepStrictEqual(cuerpo, { error: 'La reserva ya pasó' });
});
