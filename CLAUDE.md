# mediateka-api

A REST API for a personal media list. It uses Express 5, Prisma 7 with SQLite and Zod 4. There is no frontend. Node 24 runs the TypeScript files directly, with no build step.

## Docs

- `PRD.md`: read it before you change how media items, ratings, completion, auth or sessions behave, and when a product rule is unclear. Its rules are confirmed by the user. Its out-of-scope list names features to leave out unless the user asks.
- `ROADMAP.md`: read it when you choose the next task or plan a new feature.
- `specs/<feature>.md`: read a feature's spec before you plan, build or change that feature.
- `docs/openapi.yaml`: update it in the same change when an endpoint changes. `src/docs/openapi-sync.test.ts` fails when its routes and methods differ from the code.

## Reuse these, do not write new ones

Each feature in `src/<feature>/` is split into router, controller, service and schema files. Add new code into the same split.

- Validation: `validate({ body, query, params })` (`src/middleware/validate.ts`). It writes the parsed body back to `req.body`. It puts the parsed query and params in `res.locals.query` and `res.locals.params`. Read them there, as `src/media/media.controller.ts` does.
- Media schemas (`src/media/media.schema.ts`): `mediaTypeSchema`, `mediaStatusSchema`, `ratingSchema`, `createMediaSchema`, `updateMediaSchema`, `listMediaQuerySchema`, `mediaIdParamsSchema`. The type and status schemas come from the Prisma enums. Build on them rather than repeat the literal values.
- Auth schemas (`src/auth/auth.schema.ts`): `registerSchema`, `loginSchema`.
- Status, rating and completedAt: compute them only with `applyCompletionRule` (`src/media/completion-rule.ts`). Both `create` and `update` in `src/media/media.service.ts` call it.
- Current user: put the `authenticate` middleware on the route, then call `getAuthUser(res)` (`src/middleware/authenticate.ts`).
- Session cookie: use `readSessionToken`, `setSessionCookie` and `clearSessionCookie` (`src/middleware/authenticate.ts`).
- Token hashing: `hashToken` (`src/helpers/hash-token.ts`).
- Config: import `env` (`src/config/env.ts`) instead of reading `process.env`.
- Database: import `prisma` (`src/db/prisma.ts`).
- Logging: import `logger` (`src/logger.ts`).

## Checks

Run all three after a change. On 2026-12-19 all three passed:

- `npm run typecheck`
- `npm run lint`
- `npm run format:check`

## Traps

- Imports use the `.ts` extension, for example `./media.schema.ts`. `erasableSyntaxOnly` is on. Use union types or `as const` objects, not TypeScript `enum`, `namespace` or constructor parameter properties.
- The Prisma client lives in `generated/prisma`. The folder is gitignored, and `npm run setup` generates it. After a change to `prisma/schema.prisma`, the client is stale until someone generates it again.
- Every media query filters by `userId`. An item that belongs to another user returns 404, never 403 (`src/media/media.service.ts`).
- In services, throw errors with `createError(status, message)` from `http-errors`. Throw a `ZodError` for a validation rule that is not in a schema, as `applyCompletionRule` does. `errorHandler` (`src/middleware/error-handler.ts`) turns a `ZodError` into a 400 with `{ message, errors }`.
- Body schemas are `z.strictObject`. An unknown key gives a 400, so you must add every new field to its schema.
- `src/config/env.ts` exits the process if the environment is invalid. Any module that imports `env`, `prisma` or `logger` needs `DATABASE_URL` set.
- ESLint uses type-checked rules (`recommendedTypeChecked`). Narrow `unknown` values, as `getAuthUser` does, rather than cast them.
- `npm run db:reset` deletes all data in `dev.db`. The seed in `prisma/seed.ts` is not idempotent. Ask the user before you run either.
