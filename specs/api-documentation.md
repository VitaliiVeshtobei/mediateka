# Spec: API documentation

Roadmap task 1. The user confirmed the behavior below on 2026-12-19. Product rules come from `PRD.md`.

## Goal

A client learns and tries the whole API from one page, without reading `PRD.md` or the code. The description lives in `docs/openapi.yaml` and changes together with the code whenever an endpoint changes.

## Behavior

Done when:

- `GET /docs` serves a Swagger UI page in every environment, `production` included, with no login.
- The page works offline: the server itself serves the Swagger UI files the page uses, and the page loads nothing from other sites. Other files of the Swagger UI package, such as its demo page, return 404 `Route not found`.
- `GET /docs/openapi.yaml` serves the description file as YAML, with the same access as `/docs`. The page loads the description from this address.
- "Try it out" sends requests to the same server the page was opened from, on any host and port.
- The description covers every route the API has today: `POST /auth/register`, `POST /auth/login`, `POST /auth/logout`, `GET /auth/me`, `GET /media`, `POST /media`, `GET /media/{id}`, `PATCH /media/{id}`, `DELETE /media/{id}`.
- "Try it out" works for every route. After `POST /auth/login` or `POST /auth/register` from the page, calls to `/media` and `/auth/me` from the same page run in that session.
- Each route shows an example of its success body. A 204 response has no body and no example.
- Each route lists every error status code it returns, with the error body shape and one example per code. Status 500 is left out.
- The general description of the API states once that an unknown address returns 404 with `{ "message": "Route not found" }`.
- Each field and route carries the `PRD.md` rules that apply to it, in English. Examples:
  - Only a completed item may have a rating.
  - The server sets `completedAt`; the client cannot.
  - Leaving `completed` clears the rating and `completedAt`.
  - A session lasts 7 days and is not extended.
- A test fails when the set of routes and methods in the code differs from the set in the description. The test compares routes and methods only.

## Edge cases

- The test leaves out `/docs` and `/docs/openapi.yaml`, because the description does not list them.
- "Try it out" sends real requests: they create, change and delete the user's real data.
- Another user's item is documented as 404, never 403, as `PRD.md` states.
- `production` always runs over HTTPS. The session cookie stays `secure` there, so over plain HTTP "Try it out" keeps no session in `production`, and that is expected.
- When `docs/openapi.yaml` is missing or cannot be read as an OpenAPI description, the sync test fails and the server still starts. The rest of the API works; `/docs` and `/docs/openapi.yaml` return 500 with `{ "message": "Internal server error" }`, and the cause goes to the log.

## Out of scope

- The type filter and rating sort from `ROADMAP.md`. Tasks 2 and 3 add them to the description when they ship.
- A version prefix in addresses, such as `/v1`.
- Checking requests against the description. Zod schemas stay the only request check.
- Describing `/docs` and `/docs/openapi.yaml` in the description itself.
- Checking request or response fields in the sync test.

## Open questions

None.
