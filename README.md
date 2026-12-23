# Reservas de salas

Proyecto integrador del curso «Desarrollo con agentes de código (Claude Code)»: una API en Node.js, sin dependencias, para reservar salas de reunión.

## Qué función construí

- **Función 3 · Cancelar una reserva** (la elegida para la entrega): especificación en [`docs/specs/003-cancelar-reserva.md`](docs/specs/003-cancelar-reserva.md).
- También están construidas la función 1 · Crear una reserva ([`docs/specs/001-crear-reserva.md`](docs/specs/001-crear-reserva.md)) y la función 2 · Ver las reservas de una sala en un día ([`docs/specs/002-ver-reservas.md`](docs/specs/002-ver-reservas.md)).
- Falta la función 4 · Una página para reservar: `public/` solo lista las salas.
- La entrega completa está en [`docs/proyecto-final.md`](docs/proyecto-final.md).

## Cómo se corre

No tiene dependencias: no hace falta `npm install`.

```
npm start
```

Levanta el servidor en http://localhost:3000 (solo en esta máquina, `127.0.0.1`; se detiene con `Ctrl+C`).

## Cómo se prueban los criterios

```
npm test
```

Corre todas las pruebas con `node --test`; tiene que terminar con `fail 0`. Cada criterio de aceptación tiene una prueba con su `CA` en el nombre:

| Función | Pruebas | Criterios |
|---|---|---|
| 1 · Crear una reserva | `tests/reservas.test.js` | `CA-01` a `CA-06` |
| 2 · Ver las reservas de una sala en un día | `tests/ver-reservas.test.js` | `CA-01` a `CA-06` (plan de pruebas en [`docs/plan-de-pruebas.md`](docs/plan-de-pruebas.md)) |
| 3 · Cancelar una reserva | `tests/cancelar-reserva.test.js` | `CA-01` a `CA-06` |

Las pruebas de la plantilla (`tests/salas.test.js`) cubren `GET /api/salud`, `GET /api/salas` y la ruta de la API que no existe. El workflow «Pruebas» (`.github/workflows/pruebas.yml`) corre `npm test` en GitHub en cada push.

## API

| Ruta | Qué hace |
|---|---|
| `GET /api/salud` | Estado del servidor: `{ "estado": "ok" }` |
| `GET /api/salas` | Lista las 4 salas de `data/salas.json` |
| `POST /api/reservas` | Crea una reserva y responde 201 con su `id` |
| `GET /api/reservas?salaId=<id>&fecha=<YYYY-MM-DD>` | Reservas de una sala en un día, ordenadas por hora de inicio y sin `correo` |
| `DELETE /api/reservas/<id>` con `{ "correo": "..." }` | Cancela una reserva futura solo si el correo coincide con el de la reserva |

Los errores responden `{ "error": "mensaje" }` con el código HTTP correspondiente (400, 403, 404, 409). Las reservas viven en memoria y se pierden al reiniciar el servidor. La fecha se escribe `YYYY-MM-DD` y la hora `HH:MM` en 24 horas, en la hora local del servidor.

## Estructura

- `server.js`: arranca la app.
- `src/app.js`: decide qué responder a cada ruta; `src/salas.js`: catálogo de salas; `src/reservas.js`: reservas en memoria.
- `data/salas.json`: las salas.
- `public/`: la página (lista las salas; falta el formulario para reservar).
- `tests/`: las pruebas.
- `docs/`: requerimiento, especificaciones, plan de pruebas y proyecto final.

Trabajo en `main`, sin ramas. Nada real en el repositorio: las reservas y las pruebas usan datos inventados como `ana@ejemplo.com`.
