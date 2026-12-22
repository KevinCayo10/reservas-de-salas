# Proyecto final

Completa este archivo en tu repositorio, en `main` (sin ramas), y guárdalo con un commit (o edítalo en la web de GitHub). Es tu entrega: si no te toca mostrar en vivo, el instructor lo revisa por escrito.

## Función elegida

1. **Crear una reserva** (número y título en `docs/requerimiento.md`).

## Especificación

- Enlace a la especificación (`docs/specs/NNN-nombre.md`): `docs/specs/001-crear-reserva.md`
- Criterios de aceptación medibles (uno por línea, como máximo 6):
  - CA-01: con datos válidos, `POST /api/reservas` responde 201 con la reserva creada y su `id`.
  - CA-02: una reserva que se superpone con otra de la misma sala responde 409 con `La reserva se superpone con otra`.
  - CA-03: una reserva que empieza justo cuando termina otra de la misma sala responde 201 con la reserva creada.
  - CA-04: si los asistentes superan la capacidad de la sala, responde 400 con `Los asistentes superan la capacidad de la sala`.
  - CA-05: una reserva de menos de 30 minutos responde 400 con `La reserva debe durar entre 30 minutos y 8 horas`.
  - CA-06: una reserva fuera del horario permitido responde 400 con `La reserva debe estar dentro del horario permitido`.
- Preguntas abiertas que resolviste y cómo (o supuestos que tomaste): fin exclusivo (otra reserva puede empezar a la hora en que termina la anterior); horario lunes a viernes de 08:00 a 20:00 y sábados y domingos de 09:00 a 18:00; duración de 30 minutos a 8 horas en horario libre; asistentes por encima de la capacidad se rechazan con 400; no se puede reservar en el pasado y no hay tope de anticipación; fecha `YYYY-MM-DD` y hora `HH:MM` en hora local del servidor; mensajes de error en español acordados; contrato `POST /api/reservas` con 201, 400, 404 y 409. Todas las decisiones las tomó el usuario en la entrevista.
- Qué queda fuera de alcance: ver las reservas de una sala (función 2), cancelar una reserva (función 3), la página para reservar (función 4), editar reservas, persistencia (en memoria), autenticación y notificaciones, y las decisiones de cancelación y privacidad (quedan para las especificaciones de las funciones 3 y 2).

## Evidencia

- Pruebas nuevas (archivo y nombre de cada una):
- Salida de `npm test` (pega las últimas líneas):
- Si una parte no es código (plan de pruebas, documentación): enlace al archivo y cómo lo comprobaste contra el código.

## Revisión

- Algo que Claude propuso y rechazaste o corregiste, y por qué:
- Revisión de seguridad: ¿tu cambio expone datos de personas o secretos? ¿Cómo lo comprobaste?

## Qué aprendí

Una o dos frases.
