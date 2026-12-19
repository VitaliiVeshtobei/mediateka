# Spec: Filter the list by type

Roadmap task 3. The user confirmed the behavior below on 2026-12-19. Product rules come from `PRD.md`.

## Goal

A user sees only the items of one type in `GET /media`, for example only their books.

## Behavior

Done when:

- The list in `GET /media` can be filtered by type.
  - The client sends `type` with one of the types in `PRD.md`: `book`, `movie`, `series` or `game`.
  - The list holds only the user's items of that type.
- Without `type`, the list stays as it is today and holds items of all types.
- One request filters by one type only.
- The type filter works together with the status filter, the sort by rating and pages.
  - It applies to the user's whole list before the list is split into pages.
  - `totalItems` and `totalPages` count only the items that match the filter.
  - Page size and page numbers follow the existing rules in `PRD.md`.
- The response shape stays as it is. It does not say which filter was applied.

## Edge cases

- An unknown `type` value, such as `type=podcast`, returns 400 and names the allowed types.
- An empty value, `type=`, returns 400 and names the allowed types.
- A value in another letter case, such as `type=Book`, returns 400 and names the allowed types. Only the exact lowercase values are accepted.
- `type` sent more than once in one request returns 400.
- Other unknown query parameters are ignored, as today. A misspelled name, such as `typ=book`, gives the unfiltered list.
- When no item matches the filter, the response is 200 with an empty page: `items` is empty, and `totalItems` and `totalPages` are 0.
- A page past the last one returns an empty list, as `PRD.md` states.
- Another user's items never appear in the list, as `PRD.md` states.
- After an item's type changes, the next request lists it only under its new type.

## Out of scope

- A filter by more than one type in one request.
- A filter that excludes a type, such as "everything except games".
- Item counts per type.
- Sorting by type. `PRD.md` already leaves out sort orders other than newest first and by rating.

## Open questions

None.
