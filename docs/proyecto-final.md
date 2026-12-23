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
  - `tests/cancelar-reserva.test.js`:
    - `CA-01 cancela una reserva con el correo correcto y responde 200 con la reserva cancelada`
    - `CA-02 la reserva cancelada ya no aparece en la consulta del día`
    - `CA-03 el horario de una reserva cancelada se puede volver a reservar`
    - `CA-04 responde 403 si el correo no coincide con la reserva`
    - `CA-05 responde 404 si la reserva no existe`
    - `CA-06 responde 400 si la reserva ya pasó`
- Salida de `npm test` (pega las últimas líneas):

  ```
  ℹ tests 21
  ℹ suites 0
  ℹ pass 21
  ℹ fail 0
  ℹ cancelled 0
  ℹ skipped 0
  ℹ todo 0
  ```

  El workflow «Pruebas» de GitHub Actions quedó en verde en la pestaña Actions, en la ejecución del último push.
- Si una parte no es código (plan de pruebas, documentación):
  - [`docs/plan-de-pruebas.md`](plan-de-pruebas.md) cubre los 6 criterios de la función 2 (ver reservas de una sala en un día). Lo comprobé contra el código: los datos de entrada y el resultado esperado de cada fila coinciden con `docs/specs/002-ver-reservas.md`, con las pruebas de `tests/ver-reservas.test.js` (en verde en `npm test`) y con la ruta `GET /api/reservas` de `src/app.js` y la función `consultarReservas` de `src/reservas.js`.
  - `docs/specs/003-cancelar-reserva.md` también es documentación: sus 6 criterios coinciden con las pruebas de `tests/cancelar-reserva.test.js` y con la ruta `DELETE /api/reservas/:id` de `src/app.js` y la función `cancelarReserva` de `src/reservas.js`.

## Revisión

- Algo que Claude propuso y rechazaste o corregiste, y por qué:
- Revisión de seguridad: ¿tu cambio expone datos de personas o secretos? ¿Cómo lo comprobaste?

## Qué aprendí

Una o dos frases.
