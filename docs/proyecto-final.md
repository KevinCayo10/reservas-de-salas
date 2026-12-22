# Proyecto final

Completa este archivo en tu repositorio, en `main` (sin ramas), y guárdalo con un commit (o edítalo en la web de GitHub). Es tu entrega: si no te toca mostrar en vivo, el instructor lo revisa por escrito.

## Función elegida

2. **Ver las reservas de una sala en un día** (número y título en `docs/requerimiento.md`).

## Especificación

- Enlace a la especificación (`docs/specs/NNN-nombre.md`): `docs/specs/002-ver-reservas.md`
- Criterios de aceptación medibles (uno por línea, como máximo 6):
  - CA-01: `GET /api/reservas?salaId=1&fecha=2030-06-18` devuelve 200 con las reservas de esa sala y ese día ordenadas por `horaInicio`, sin `correo`.
  - CA-02: una sala sin reservas ese día devuelve 200 con `[]`.
  - CA-03: una sala inexistente devuelve 404 con `La sala no existe`.
  - CA-04: si falta la fecha, devuelve 400 con `Faltan datos obligatorios`.
  - CA-05: una fecha con formato inválido devuelve 400 con `Faltan datos obligatorios`.
  - CA-06: una fecha inexistente en el calendario devuelve 400 con `Faltan datos obligatorios`.
- Preguntas abiertas que resolviste y cómo (o supuestos que tomaste): se muestra nombre, horas y asistentes y nunca el correo; endpoint `GET /api/reservas?salaId=&fecha=` con arreglo ordenado por `horaInicio`; no se calculan horas libres; errores con los mensajes ya acordados (400 si faltan datos o la fecha es inválida, 404 si la sala no existe); formato de fecha y hora heredado de la función 1. Todas las decisiones las tomó el usuario en la entrevista.
- Qué queda fuera de alcance: crear reservas (función 1), cancelar reservas (función 3), la página para reservar (función 4), calcular horas libres, mostrar el correo, editar reservas, persistencia (en memoria), autenticación y notificaciones, y zonas horarias distintas de la hora local del servidor.

## Evidencia

- Pruebas nuevas (archivo y nombre de cada una):
- Salida de `npm test` (pega las últimas líneas):
- Si una parte no es código (plan de pruebas, documentación): enlace al archivo y cómo lo comprobaste contra el código.

## Revisión

- Algo que Claude propuso y rechazaste o corregiste, y por qué:
- Revisión de seguridad: ¿tu cambio expone datos de personas o secretos? ¿Cómo lo comprobaste?

## Qué aprendí

Una o dos frases.
