# AGENTS.md

## Stack
Node.js, Express 5, MongoDB with Mongoose, CommonJS (require) in src. Tests: Vitest and Supertest.

## Structure
- routes -> controllers -> services -> repositories -> models. Each layer only calls the one below it.
- Controllers only read the request and send the response. Business rules live in services. Only repositories talk to the database.
- Models: `mongoose.models.X || mongoose.model(...)`.
- Errors go through the errorHandler in src/middleware.
- src/app.js builds and exports the app and never calls listen. Only src/server.js starts the server.
- The frontend is plain HTML, CSS and JS in public, served with express.static before errorHandler.

## Fixed API contract (product owner tests)
- GET /api/gifts returns 200 and an array of at least 3 gifts, each with id, name and available stock.
- POST /api/reservations with orderId and elfId. Missing fields give 400 and a body with `error`.
- Never edit tests/api.test.js.

## Commands
- `npm test` runs all tests.
- `npx vitest run -t "test name"` runs one test.
- Tests connect to the test database `santalogistics-test` and seed 3 gifts in tests/setup.js. Tests never connect themselves.

## Error status
- Missing order or gift: 404.
- Invalid input or invalid id: 400.
- Order already reserved, gift sold out or invalid status change: 409.
- Always a clear `error` message, and no data changed on failure.

## Workflow
- A prompt that names a failing test is the whole task.
- Stop and say so if the test is missing or already passes.
- Never edit existing tests.
- Write the smallest code that makes the test pass, then run `npm test`.
- When green, remove duplication, then run `npm test` again.
- Implement only what the named failing test requires. Do not add other endpoints, cases or status codes.

## Patterns
- Reserving a gift is one atomic findOneAndUpdate with a condition (stock > 0) and $inc: -1. Never read then write in two steps. Stock must never go negative.
- One reservation per order. If an order already has a reservation, return 409.