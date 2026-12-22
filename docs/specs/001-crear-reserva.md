# Especificación: Crear una reserva

- **Función:** 1. Crear una reserva (`docs/requerimiento.md`)
- **Estado:** borrador

## Qué problema resuelve

Permitir que una persona reserve una sala indicando la fecha, la hora de inicio y de fin, su nombre, su correo y el número de asistentes, sin que dos reservas de la misma sala se crucen.

## Decisiones (preguntas abiertas resueltas)

| Pregunta | Decisión | Quién decidió |
|---|---|---|
| Si una reserva termina a las 10:00, ¿otra puede empezar a las 10:00? | Sí. El fin es exclusivo: una reserva puede empezar exactamente cuando termina otra en la misma sala. | Usuario |
| ¿Hay horario laboral? ¿Se puede reservar de noche o en fin de semana? | Lunes a viernes de 08:00 a 20:00; sábados y domingos de 09:00 a 18:00. La reserva completa debe quedar dentro del horario permitido. | Usuario |
| ¿Cuánto puede durar como mínimo y como máximo? ¿En bloques o libre? | Entre 30 minutos y 8 horas. Horario libre, sin bloques: se acepta cualquier minuto. | Usuario |
| ¿Qué pasa si los asistentes son más que la capacidad de la sala? | Se rechaza con 400 y el mensaje `Los asistentes superan la capacidad de la sala`. | Usuario |
| ¿Se puede reservar en el pasado? ¿Con cuánta anticipación como máximo? | No se puede reservar en el pasado. No hay tope de anticipación a futuro. | Usuario |
| ¿En qué zona horaria están las horas? ¿Cómo se escriben fecha y hora? | Hora local del servidor. Fecha `YYYY-MM-DD` y hora `HH:MM` en 24 horas. | Usuario |
| ¿Qué mensaje ve la persona cuando algo no se puede hacer? | Los errores responden `{ "error": "<mensaje>" }` con los textos en español acordados: `Faltan datos obligatorios`, `La sala no existe`, `La reserva se superpone con otra`, `Los asistentes superan la capacidad de la sala`, `La reserva debe durar entre 30 minutos y 8 horas`, `La reserva debe estar dentro del horario permitido`, `La reserva no puede ser en el pasado`, `La hora de fin debe ser posterior a la de inicio`. | Usuario |
| ¿Cómo se crea una reserva y qué devuelve la API? | `POST /api/reservas` con `{ salaId, fecha, horaInicio, horaFin, nombre, correo, asistentes }`. Responde 201 con la reserva creada, incluido un `id` numérico; 400 si faltan datos o son inválidos; 404 si la sala no existe; 409 si se superpone con otra. | Usuario |
| ¿Quién puede cancelar y qué se muestra de otras personas? | Fuera de alcance de esta función: se decide en las especificaciones de las funciones 3 y 2. | Usuario |

## Criterios de aceptación

- **CA-01** · Dado que no hay reservas, cuando se envía `POST /api/reservas` con `{ "salaId": 1, "fecha": "2030-06-18", "horaInicio": "10:00", "horaFin": "11:00", "nombre": "Ana Pérez", "correo": "ana@ejemplo.com", "asistentes": 4 }`, entonces responde 201 con `{ "id": 1, "salaId": 1, "fecha": "2030-06-18", "horaInicio": "10:00", "horaFin": "11:00", "nombre": "Ana Pérez", "correo": "ana@ejemplo.com", "asistentes": 4 }`.
- **CA-02** · Dado que existe una reserva en la sala 1 el 2030-06-18 de 10:00 a 11:00, cuando se envía `POST /api/reservas` con `{ "salaId": 1, "fecha": "2030-06-18", "horaInicio": "10:30", "horaFin": "11:30", "nombre": "Bruno Díaz", "correo": "bruno@ejemplo.com", "asistentes": 2 }`, entonces responde 409 con `{ "error": "La reserva se superpone con otra" }`.
- **CA-03** · Dado que existe una reserva en la sala 1 el 2030-06-18 de 10:00 a 11:00 con id 1, cuando se envía `POST /api/reservas` con `{ "salaId": 1, "fecha": "2030-06-18", "horaInicio": "11:00", "horaFin": "12:00", "nombre": "Carla Gómez", "correo": "carla@ejemplo.com", "asistentes": 2 }`, entonces responde 201 con `{ "id": 2, "salaId": 1, "fecha": "2030-06-18", "horaInicio": "11:00", "horaFin": "12:00", "nombre": "Carla Gómez", "correo": "carla@ejemplo.com", "asistentes": 2 }`.
- **CA-04** · Dado que no hay reservas, cuando se envía `POST /api/reservas` con `{ "salaId": 3, "fecha": "2030-06-18", "horaInicio": "10:00", "horaFin": "11:00", "nombre": "Diego Ruiz", "correo": "diego@ejemplo.com", "asistentes": 5 }` (sala 3, Sala Caribe, capacidad 4), entonces responde 400 con `{ "error": "Los asistentes superan la capacidad de la sala" }`.
- **CA-05** · Dado que no hay reservas, cuando se envía `POST /api/reservas` con `{ "salaId": 2, "fecha": "2030-06-18", "horaInicio": "10:00", "horaFin": "10:20", "nombre": "Elena Castro", "correo": "elena@ejemplo.com", "asistentes": 3 }`, entonces responde 400 con `{ "error": "La reserva debe durar entre 30 minutos y 8 horas" }`.
- **CA-06** · Dado que no hay reservas, cuando se envía `POST /api/reservas` con `{ "salaId": 4, "fecha": "2030-06-23", "horaInicio": "08:00", "horaFin": "09:00", "nombre": "Facundo Silva", "correo": "facundo@ejemplo.com", "asistentes": 3 }` (domingo 2030-06-23, horario permitido de 09:00 a 18:00), entonces responde 400 con `{ "error": "La reserva debe estar dentro del horario permitido" }`.

## Fuera de alcance

- Ver las reservas de una sala en un día (función 2).
- Cancelar una reserva (función 3).
- La página para reservar (función 4).
- Editar o modificar una reserva existente.
- Quién puede cancelar y qué datos de otras personas se muestran (se deciden en las especificaciones de las funciones 3 y 2).
- Persistencia: las reservas viven en memoria y se pierden al reiniciar el servidor.
- Autenticación, sesiones y notificaciones por correo.
- Zonas horarias distintas de la hora local del servidor.

## Cómo se comprueba

- Pruebas: archivo `tests/reservas.test.js` con una prueba por criterio:
  - `CA-01 crea una reserva válida y responde 201 con la reserva y su id`
  - `CA-02 rechaza una reserva superpuesta con 409`
  - `CA-03 permite una reserva que empieza justo cuando termina otra`
  - `CA-04 rechaza asistentes que superan la capacidad con 400`
  - `CA-05 rechaza una reserva de menos de 30 minutos con 400`
  - `CA-06 rechaza una reserva fuera del horario permitido con 400`
- Comando: `npm test` termina con `fail 0`.
