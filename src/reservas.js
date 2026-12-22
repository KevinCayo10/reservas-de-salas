// Reservas en memoria: se pierden al reiniciar el servidor (no hay base de datos).
const { buscarSala } = require('./salas');

const reservas = [];
let proximoId = 1;

// Las pruebas llaman a esto para empezar cada caso sin reservas.
function limpiarReservas() {
  reservas.length = 0;
  proximoId = 1;
}

function aMinutos(hora) {
  const [h, m] = hora.split(':').map(Number);
  return h * 60 + m;
}

function fechaValida(fecha) {
  const partes = /^(\d{4})-(\d{2})-(\d{2})$/.exec(fecha);
  if (!partes) return null;
  const [anio, mes, dia] = partes.slice(1).map(Number);
  const d = new Date(anio, mes - 1, dia);
  if (d.getFullYear() !== anio || d.getMonth() !== mes - 1 || d.getDate() !== dia) return null;
  return d;
}

function horaValida(hora) {
  return typeof hora === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(hora);
}

// Devuelve { estado, cuerpo } listo para responder.
function crearReserva(datos) {
  const error = (estado, mensaje) => ({ estado, cuerpo: { error: mensaje } });

  if (!datos || typeof datos !== 'object') return error(400, 'Faltan datos obligatorios');
  const { salaId, fecha, horaInicio, horaFin, nombre, correo, asistentes } = datos;
  const dia = typeof fecha === 'string' ? fechaValida(fecha) : null;
  const datosValidos =
    Number.isInteger(salaId) &&
    dia !== null &&
    horaValida(horaInicio) &&
    horaValida(horaFin) &&
    typeof nombre === 'string' && nombre.trim() !== '' &&
    typeof correo === 'string' && correo.trim() !== '' &&
    Number.isInteger(asistentes) && asistentes >= 1;
  if (!datosValidos) return error(400, 'Faltan datos obligatorios');

  const sala = buscarSala(salaId);
  if (!sala) return error(404, 'La sala no existe');

  const minInicio = aMinutos(horaInicio);
  const minFin = aMinutos(horaFin);
  if (minFin <= minInicio) return error(400, 'La hora de fin debe ser posterior a la de inicio');

  const duracion = minFin - minInicio;
  if (duracion < 30 || duracion > 8 * 60) {
    return error(400, 'La reserva debe durar entre 30 minutos y 8 horas');
  }

  const esFinDeSemana = dia.getDay() === 0 || dia.getDay() === 6;
  const apertura = (esFinDeSemana ? 9 : 8) * 60;
  const cierre = (esFinDeSemana ? 18 : 20) * 60;
  if (minInicio < apertura || minFin > cierre) {
    return error(400, 'La reserva debe estar dentro del horario permitido');
  }

  const inicio = new Date(dia.getFullYear(), dia.getMonth(), dia.getDate(), Math.floor(minInicio / 60), minInicio % 60);
  if (inicio.getTime() < Date.now()) return error(400, 'La reserva no puede ser en el pasado');

  if (asistentes > sala.capacidad) {
    return error(400, 'Los asistentes superan la capacidad de la sala');
  }

  // Fin exclusivo: una reserva puede empezar justo cuando termina otra.
  const seSuperpone = reservas.some(
    (r) =>
      r.salaId === salaId &&
      r.fecha === fecha &&
      minInicio < aMinutos(r.horaFin) &&
      aMinutos(r.horaInicio) < minFin
  );
  if (seSuperpone) return error(409, 'La reserva se superpone con otra');

  const reserva = { id: proximoId++, salaId, fecha, horaInicio, horaFin, nombre, correo, asistentes };
  reservas.push(reserva);
  return { estado: 201, cuerpo: reserva };
}

// Reservas de una sala en un día, ordenadas por hora de inicio y sin correo.
function consultarReservas(salaId, fecha) {
  const error = (estado, mensaje) => ({ estado, cuerpo: { error: mensaje } });

  if (!salaId || !fecha || typeof fecha !== 'string' || fechaValida(fecha) === null) {
    return error(400, 'Faltan datos obligatorios');
  }
  if (!buscarSala(salaId)) return error(404, 'La sala no existe');

  const lista = reservas
    .filter((r) => r.salaId === Number(salaId) && r.fecha === fecha)
    .sort((a, b) => aMinutos(a.horaInicio) - aMinutos(b.horaInicio))
    .map(({ correo, ...reserva }) => reserva);
  return { estado: 200, cuerpo: lista };
}

// Cancela una reserva futura si el correo coincide con el de quien reservó.
function cancelarReserva(id, datos) {
  const error = (estado, mensaje) => ({ estado, cuerpo: { error: mensaje } });

  if (!datos || typeof datos !== 'object' || typeof datos.correo !== 'string' || datos.correo.trim() === '') {
    return error(400, 'Faltan datos obligatorios');
  }

  const indice = reservas.findIndex((r) => r.id === Number(id));
  if (indice === -1) return error(404, 'La reserva no existe');
  const reserva = reservas[indice];

  if (reserva.correo !== datos.correo) return error(403, 'El correo no coincide con la reserva');

  const dia = fechaValida(reserva.fecha);
  const [h, m] = reserva.horaInicio.split(':').map(Number);
  const inicio = new Date(dia.getFullYear(), dia.getMonth(), dia.getDate(), h, m);
  if (inicio.getTime() < Date.now()) return error(400, 'La reserva ya pasó');

  reservas.splice(indice, 1);
  const { correo, ...cancelada } = reserva;
  return { estado: 200, cuerpo: cancelada };
}

module.exports = { reservas, limpiarReservas, crearReserva, consultarReservas, cancelarReserva };
