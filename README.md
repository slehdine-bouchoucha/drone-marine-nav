# Drone Navigation API

REST backend for autonomous marine drone navigation. Users submit routes, operators review them, admins recharge tokens.

**Stack:** Node.js 22 · Express 5 · TypeScript · PostgreSQL · Sequelize · Zod · Jest · Docker

---

## Quick Start (Docker)

```bash
git clone https://github.com/slehdine-bouchoucha/drone-marine-nav.git
cd drone-project
docker compose up --build
```

| Service | URL |
|---------|-----|
| API | http://localhost:3001 |
| PostgreSQL | localhost:5432 |

Database is **seeded on first startup** (skipped if already populated). Data persists in the Docker volume.

```bash
docker compose down        # stop
docker compose down -v     # wipe volume + fresh DB
```

---

## Local Development

```bash
npm install
npx tsx generate-keys.ts   # paste keys into .env
npm run seed
npm run dev                # http://localhost:3000
```

---

## Postman

**Option 1 — file:** `postman/drone-navigation-api.postman_collection.json`
1. Import in Postman → set `baseUrl` to `http://localhost:3001` (Docker) or `http://localhost:3000` (local)
2. Enable **Settings → Cookies**
3. Run a **Login** request first — auth uses cookies, not Bearer headers

**Option 2 — link:**
```
https://winter-moon-584276.postman.co/workspace/My-Workspace~5ca8bb7c-2b34-44a1-8d3a-538060740b74/collection/28490025-290b5207-6f5f-4b08-a8b3-7669c617eef9?action=share&source=copy-link&creator=28490025
```



---

## Test Accounts

| Role | Email | Password |
|------|-------|----------|
| Admin | `admin@test.com` | `Admin1234` |
| Operator | `operator@test.com` | `Operator1234` |
| User | `user@test.com` | `User1234` |
| User | `user2@test.com` | `User21234` |
| User (0 tokens) | `broke@test.com` | `Broke1234` |

Seeded data: 3 forbidden areas · 5 sample plans · all plan statuses covered.

---

## API Overview

| Module | Routes | Access |
|--------|--------|--------|
| Auth | `/api/auth/*` | Public / authenticated |
| Plans | `/api/plans` | User |
| Export | `/api/plans/export?format=json\|pdf` | User |
| Forbidden Areas | `/api/forbidden-areas` | Public |
| Operator | `/api/forbidden-areas`, `/api/requests` | Operator |
| Admin | `/api/users/recharge`, `/api/users/search` | Admin |

**Plan rules:** 4.5 tokens · start ≥ 24h ahead · no forbidden-area intersection · first waypoint = last waypoint.

---

## Project Structure

```
src/
├── index.ts          # App entry
├── config/           # DB, env (Zod), auth, seed
├── modules/          # Auth, Plans, Export, Operator, Admin, ForbiddenAreas, Users
└── shared/           # Middleware + custom errors
test/                 # Jest unit tests
postman/              # Postman collection
```

**Flow:** `Router → Controller → Service → Repository → Model`

---

## 4. System Architecture

### 4.1 Modular Monolith
Single deployable app split into feature modules. Each module owns its router, controller, service, repository, and validators.

**Why:** Clean domain separation without microservice complexity.

### 4.2 Layered Architecture
```
HTTP → Router → Controller → Service → Repository → PostgreSQL
```
Controllers handle HTTP only. Services hold business rules. Repositories isolate all DB access.

**Why:** Testable layers with a single responsibility each.

### 4.3 Composition Root
Dependencies are wired in each module's `index.ts`. `src/index.ts` only mounts routers.

**Why:** Explicit, visible wiring — easy to mock in tests.

---

## 5. Design Patterns

| # | Pattern | Where | Why |
|---|---------|-------|-----|
| 5.1 | **Repository** | `*.repository.ts` | Decouples services from Sequelize |
| 5.2 | **Dependency Injection** | Constructor injection + `index.ts` wiring | Testable, explicit dependencies |
| 5.3 | **Chain of Responsibility** | Auth → validate → controller → error middleware | Cross-cutting logic kept out of controllers |
| 5.4 | **Factory** | `createPlanRouter()`, `createAuthRouter()`, … | Separates route config from wiring |
| 5.5 | **Singleton** | `jwtService`, `tokenRevocationStore` | Shared auth state across requests |
| 5.6 | **DTO + Validation** | Zod in `*.validators.ts` + `validate()` middleware | Typed, early input rejection |
| 5.7 | **Custom Error Hierarchy** | `AppError` subclasses → `errorMiddleware` | Consistent HTTP error responses |

---

## Environment Validation (Zod)

All environment variables are validated at startup in `src/config/env.ts` using **Zod**:

```typescript
const envSchema = z.object({
  PORT: z.coerce.number().default(3000),
  DB_HOST: z.string(),
  JWT_PRIVATE_KEY: z.string(),
  // ...
});
export const env = envSchema.parse(process.env);
```

The app **fails fast** on startup if any required variable is missing or invalid — no silent misconfiguration at runtime. Zod is an industry-standard validation library widely used in TypeScript backends for both env config and request DTOs.

| Variable | Description |
|----------|-------------|
| `PORT` | Server port |
| `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD` | PostgreSQL |
| `JWT_PRIVATE_KEY`, `JWT_PUBLIC_KEY` | RSA keys (`npx tsx generate-keys.ts`) |
| `COOKIE_SECRET` | Cookie signing secret |

---

## Authentication & XSS Protection

JWTs live in **HTTP-only signed cookies** — not `localStorage`.

Tokens in `localStorage` are readable by any JavaScript, making them vulnerable to **XSS theft**. HTTP-only cookies are inaccessible to `document.cookie`. Flags used: `httpOnly`, `signed`, `sameSite: strict`.

---

## Testing (Jest)

```bash
npm test
```

Unit tests in `test/middleware/` cover shared middleware in isolation:

| File | What it tests |
|------|---------------|
| `validate.middleware.test.ts` | Zod schema validation — valid input passes, invalid input throws `BadRequestError` |
| `error.middleware.test.ts` | Global error handler — `AppError` returns correct status/code, unknown errors return 500 |

Tests run without a database or HTTP server — middleware is tested directly with mocked Express `req`/`res`/`next`.

---

## Note on `.env` Files

In production, `.env` files with secrets are **never committed to GitHub** — they belong in secret managers or CI/CD env vars. For this **academic project**, a local `.env` is provided for easy setup and evaluation only.

---
## UML Diagrams

You can find the UML diagrams (sequence and use case diagrams) illustrating the system's design and interactions in the [`diagrames`](./diagrames) folder.
## License · ISC
