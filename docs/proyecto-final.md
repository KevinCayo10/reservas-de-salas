# Proyecto final

Completa este archivo en tu repositorio, en `main` (sin ramas), y guárdalo con un commit (o edítalo en la web de GitHub). Es tu entrega: si no te toca mostrar en vivo, el instructor lo revisa por escrito.

## Función elegida

3. **Cancelar una reserva** (número y título en `docs/requerimiento.md`).

## Especificación

- Enlace a la especificación (`docs/specs/NNN-nombre.md`): `docs/specs/003-cancelar-reserva.md`
- Criterios de aceptación medibles (uno por línea, como máximo 6):
  - CA-01: `DELETE /api/reservas/1` con el correo de la reserva responde 200 con la reserva cancelada, sin `correo`.
  - CA-02: la reserva cancelada ya no aparece en `GET /api/reservas?salaId=1&fecha=2030-06-18` (devuelve `[]`).
  - CA-03: el horario de una reserva cancelada se puede volver a reservar (`POST /api/reservas` responde 201 con la nueva reserva).
  - CA-04: si el correo no coincide con la reserva, responde 403 con `El correo no coincide con la reserva`.
  - CA-05: si la reserva no existe, responde 404 con `La reserva no existe`.
  - CA-06: si la reserva ya pasó, responde 400 con `La reserva ya pasó`.
- Preguntas abiertas que resolviste y cómo (o supuestos que tomaste): solo puede cancelar quien reservó, enviando el correo de la reserva; endpoint `DELETE /api/reservas/:id` con `{ "correo": "..." }`; al cancelar se libera el horario y la reserva desaparece de la consulta del día; errores con 404 (inexistente o ya cancelada), 403 (correo incorrecto), 400 (cuerpo inválido o sin correo; reserva pasada); formato de fecha y hora heredado de las funciones 1 y 2. Todas las decisiones las tomó el usuario en la entrevista.
- Qué queda fuera de alcance: crear reservas (función 1), ver reservas (función 2), la página para reservar (función 4), editar o reactivar reservas, cancelar reservas pasadas o en nombre de otra persona, roles de administración, persistencia (en memoria), autenticación y notificaciones, y zonas horarias distintas de la hora local del servidor.

## Evidencia

- Pruebas nuevas (archivo y nombre de cada una):
- Salida de `npm test` (pega las últimas líneas):
- Si una parte no es código (plan de pruebas, documentación): enlace al archivo y cómo lo comprobaste contra el código.

## Revisión

- Algo que Claude propuso y rechazaste o corregiste, y por qué:
- Revisión de seguridad: ¿tu cambio expone datos de personas o secretos? ¿Cómo lo comprobaste?

## Qué aprendí

Una o dos frases.
