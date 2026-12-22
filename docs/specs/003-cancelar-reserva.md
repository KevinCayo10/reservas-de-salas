# Especificación: Cancelar una reserva

- **Función:** 3. Cancelar una reserva (`docs/requerimiento.md`)
- **Estado:** borrador

## Qué problema resuelve

Permitir que quien hizo una reserva la cancele si ya no la necesita, dejando ese horario libre para otras personas.

## Decisiones (preguntas abiertas resueltas)

| Pregunta | Decisión | Quién decidió |
|---|---|---|
| ¿Quién puede cancelar una reserva? | Solo quien la hizo, identificándose con el mismo `correo` con el que reservó. Si el correo no coincide, responde 403 con `{ "error": "El correo no coincide con la reserva" }`. | Usuario |
| ¿Cómo se cancela una reserva y qué devuelve la API? | `DELETE /api/reservas/:id` con cuerpo JSON `{ "correo": "<correo>" }`. Responde 200 con la reserva cancelada: `{ id, salaId, fecha, horaInicio, horaFin, nombre, asistentes }` (sin `correo`). | Usuario |
| ¿Qué pasa con el horario y con la consulta del día después de cancelar? | El horario queda libre (otra reserva puede ocuparlo) y la reserva ya no aparece en `GET /api/reservas`. | Usuario |
| ¿Qué responde si la reserva no existe, el correo no coincide o falta el correo? | Reserva inexistente o ya cancelada: 404 con `{ "error": "La reserva no existe" }`. Correo que no coincide: 403 con `{ "error": "El correo no coincide con la reserva" }`. Cuerpo inválido o sin `correo`: 400 con `{ "error": "Faltan datos obligatorios" }`. | Usuario |
| ¿Se puede cancelar una reserva que ya pasó o ya empezó? | No. Solo se cancelan reservas futuras: si la fecha y hora de inicio ya pasaron, responde 400 con `{ "error": "La reserva ya pasó" }`. | Usuario |
| ¿Zona horaria y formato de fecha y hora? | Heredado de las funciones 1 y 2: hora local del servidor, fecha `YYYY-MM-DD` y horas `HH:MM` en 24 horas. | Usuario |

## Criterios de aceptación

- **CA-01** · Dado que existe la reserva id 1 en la sala 1 el 2030-06-18 de 10:00 a 11:00, a nombre de «Ana Pérez», con correo `ana@ejemplo.com` y 4 asistentes, cuando se envía `DELETE /api/reservas/1` con cuerpo `{ "correo": "ana@ejemplo.com" }`, entonces responde 200 con `{ "id": 1, "salaId": 1, "fecha": "2030-06-18", "horaInicio": "10:00", "horaFin": "11:00", "nombre": "Ana Pérez", "asistentes": 4 }`.
- **CA-02** · Dado que existe la reserva id 1 en la sala 1 el 2030-06-18 de 10:00 a 11:00 con correo `ana@ejemplo.com` y ya fue cancelada con `DELETE /api/reservas/1` y `{ "correo": "ana@ejemplo.com" }`, cuando se envía `GET /api/reservas?salaId=1&fecha=2030-06-18`, entonces responde 200 con `[]`.
- **CA-03** · Dado que existe la reserva id 1 en la sala 1 el 2030-06-18 de 10:00 a 11:00 con correo `ana@ejemplo.com` y ya fue cancelada con `DELETE /api/reservas/1` y `{ "correo": "ana@ejemplo.com" }`, cuando se envía `POST /api/reservas` con `{ "salaId": 1, "fecha": "2030-06-18", "horaInicio": "10:00", "horaFin": "11:00", "nombre": "Bruno Díaz", "correo": "bruno@ejemplo.com", "asistentes": 2 }`, entonces responde 201 con `{ "id": 2, "salaId": 1, "fecha": "2030-06-18", "horaInicio": "10:00", "horaFin": "11:00", "nombre": "Bruno Díaz", "correo": "bruno@ejemplo.com", "asistentes": 2 }`.
- **CA-04** · Dado que existe la reserva id 1 en la sala 1 el 2030-06-18 de 10:00 a 11:00 con correo `ana@ejemplo.com`, cuando se envía `DELETE /api/reservas/1` con cuerpo `{ "correo": "bruno@ejemplo.com" }`, entonces responde 403 con `{ "error": "El correo no coincide con la reserva" }`.
- **CA-05** · Dado que no existe la reserva 99, cuando se envía `DELETE /api/reservas/99` con cuerpo `{ "correo": "ana@ejemplo.com" }`, entonces responde 404 con `{ "error": "La reserva no existe" }`.
- **CA-06** · Dado que existe en memoria la reserva id 1 en la sala 1 el 2020-01-01 de 10:00 a 11:00 con correo `ana@ejemplo.com` (fecha ya pasada, cargada directo en el almacén porque `POST /api/reservas` no acepta fechas pasadas), cuando se envía `DELETE /api/reservas/1` con cuerpo `{ "correo": "ana@ejemplo.com" }`, entonces responde 400 con `{ "error": "La reserva ya pasó" }`.

## Fuera de alcance

- Crear reservas (función 1) y ver las reservas de un día (función 2).
- La página para reservar (función 4).
- Editar una reserva o reactivar una reserva cancelada.
- Cancelar reservas pasadas o ya iniciadas, o cancelar en nombre de otra persona.
- Roles especiales o administración con permisos para cancelar reservas ajenas.
- Persistencia: las reservas viven en memoria y se pierden al reiniciar el servidor.
- Autenticación, sesiones y notificaciones por correo.
- Zonas horarias distintas de la hora local del servidor.

## Cómo se comprueba

- Pruebas: archivo `tests/cancelar-reserva.test.js` con una prueba por criterio:
  - `CA-01 cancela una reserva con el correo correcto y responde 200 con la reserva cancelada`
  - `CA-02 la reserva cancelada ya no aparece en la consulta del día`
  - `CA-03 el horario de una reserva cancelada se puede volver a reservar`
  - `CA-04 responde 403 si el correo no coincide con la reserva`
  - `CA-05 responde 404 si la reserva no existe`
  - `CA-06 responde 400 si la reserva ya pasó`
- Nota: para CA-06 la reserva pasada se carga directamente en el arreglo `reservas` de `src/reservas.js`, porque la validación de la función 1 no permite crear reservas en el pasado.
- Comando: `npm test` termina con `fail 0`.
