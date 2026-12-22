# Especificación: Ver las reservas de una sala en un día

- **Función:** 2. Ver las reservas de una sala en un día (`docs/requerimiento.md`)
- **Estado:** borrador

## Qué problema resuelve

Permitir saber qué horas están ocupadas y cuáles libres en una sala para una fecha, mostrando quién reservó sin exponer el correo de otras personas.

## Decisiones (preguntas abiertas resueltas)

| Pregunta | Decisión | Quién decidió |
|---|---|---|
| Al ver las reservas de una sala, ¿qué se muestra de las otras personas? | Se muestra `nombre`, `horaInicio`, `horaFin` y `asistentes`; el `correo` nunca se incluye en la respuesta. | Usuario |
| ¿Cómo se consultan las reservas de una sala en un día y qué devuelve? | `GET /api/reservas?salaId=<id>&fecha=<YYYY-MM-DD>` responde 200 con un arreglo de las reservas de esa sala y ese día, ordenado por `horaInicio`. Cada reserva es `{ id, salaId, fecha, horaInicio, horaFin, nombre, asistentes }` (sin `correo`). Un día sin reservas devuelve `[]`. | Usuario |
| ¿La consulta devuelve también las horas libres calculadas? | No. Devuelve solo las reservas; las horas libres se deducen del horario permitido (lun–vie 08:00–20:00, sáb–dom 09:00–18:00). | Usuario |
| ¿Qué responde si faltan parámetros, la fecha es inválida o la sala no existe? | Si falta `salaId` o `fecha`, o la fecha no es una fecha `YYYY-MM-DD` válida, responde 400 con `{ "error": "Faltan datos obligatorios" }`. Si la sala no existe, responde 404 con `{ "error": "La sala no existe" }`. | Usuario |
| ¿En qué zona horaria están las horas y cómo se escriben fecha y hora? | Heredado de la función 1: hora local del servidor, fecha `YYYY-MM-DD` y horas `HH:MM` en 24 horas. | Usuario |

## Criterios de aceptación

- **CA-01** · Dadas las reservas creadas: sala 1, 2030-06-18, 14:00–15:00, «Ana Pérez», 4 asistentes (id 1); sala 1, 2030-06-18, 10:00–11:00, «Bruno Díaz», 2 asistentes (id 2); sala 2, 2030-06-18, 09:00–10:00, «Carla Gómez», 3 asistentes (id 3); sala 1, 2030-06-19, 10:00–11:00, «Diego Ruiz», 3 asistentes (id 4), cuando se envía `GET /api/reservas?salaId=1&fecha=2030-06-18`, entonces responde 200 con `[ { "id": 2, "salaId": 1, "fecha": "2030-06-18", "horaInicio": "10:00", "horaFin": "11:00", "nombre": "Bruno Díaz", "asistentes": 2 }, { "id": 1, "salaId": 1, "fecha": "2030-06-18", "horaInicio": "14:00", "horaFin": "15:00", "nombre": "Ana Pérez", "asistentes": 4 } ]`.
- **CA-02** · Dado que no hay reservas en la sala 4 el 2030-06-18, cuando se envía `GET /api/reservas?salaId=4&fecha=2030-06-18`, entonces responde 200 con `[]`.
- **CA-03** · Dado que no existe la sala 99, cuando se envía `GET /api/reservas?salaId=99&fecha=2030-06-18`, entonces responde 404 con `{ "error": "La sala no existe" }`.
- **CA-04** · Cuando se envía `GET /api/reservas?salaId=1` (sin `fecha`), entonces responde 400 con `{ "error": "Faltan datos obligatorios" }`.
- **CA-05** · Cuando se envía `GET /api/reservas?salaId=1&fecha=18-06-2030`, entonces responde 400 con `{ "error": "Faltan datos obligatorios" }`.
- **CA-06** · Cuando se envía `GET /api/reservas?salaId=1&fecha=2030-02-30`, entonces responde 400 con `{ "error": "Faltan datos obligatorios" }`.

## Fuera de alcance

- Crear reservas (función 1) y cancelar reservas (función 3).
- La página para reservar (función 4).
- Calcular o devolver las horas libres: se deducen del horario permitido.
- Mostrar el correo de quien reserva.
- Editar reservas existentes.
- Persistencia: las reservas viven en memoria y se pierden al reiniciar el servidor.
- Autenticación, sesiones y notificaciones por correo.
- Zonas horarias distintas de la hora local del servidor.

## Cómo se comprueba

- Pruebas: archivo `tests/ver-reservas.test.js` con una prueba por criterio:
  - `CA-01 lista las reservas del día de una sala ordenadas por horaInicio y sin correo`
  - `CA-02 devuelve un arreglo vacío si la sala no tiene reservas ese día`
  - `CA-03 responde 404 si la sala no existe`
  - `CA-04 responde 400 si falta la fecha`
  - `CA-05 responde 400 si la fecha tiene formato inválido`
  - `CA-06 responde 400 si la fecha no existe en el calendario`
- Comando: `npm test` termina con `fail 0`.
