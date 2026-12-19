# Spec: Sort the list by rating

Roadmap task 2. The user confirmed the behavior below on 2026-12-19. Product rules come from `PRD.md`.

## Goal

A user sees their best-rated or worst-rated items first in `GET /media`, while the default order stays newest first.

## Behavior

Done when:

- The list in `GET /media` can be sorted by rating.
  - The client sends `sort=rating`.
  - Directions: `order=desc`, highest first (5 to 1), or `order=asc`, lowest first (1 to 5).
  - A sort by rating with no `order` is highest first.
- Without a sort, the order stays as it is today: newest first.
- The sort works together with the status filter and with pages.
  - It works with every status.
  - It applies to the user's whole list before the list is split into pages. Page size, page numbers, `totalItems` and `totalPages` follow the existing rules.

## Edge cases

- Items without a rating come after all rated items, in both directions. This covers `planned` and `in_progress` items and `completed` items without a rating.
- Items with the same rating are listed newest first, in both directions. Items without a rating are also listed newest first among themselves.
- With the `planned` or `in_progress` filter, no item has a rating, so the order is newest first.
- An unknown `sort` or `order` value returns 400 and names the allowed values.
- `order` without `sort=rating` returns 400.
- `sort` or `order` sent more than once in one request returns 400.
- Other unknown query parameters are ignored, as today. A misspelled name, such as `sortt=rating`, gives the default order.
- The response shape stays as it is. It does not say which sort was applied.
- An empty list returns an empty page, as today.
- A list where no item has a rating is ordered newest first in both directions.
- A page past the last one returns an empty list, as `PRD.md` states.
- An item that leaves `completed` loses its rating, so it moves to the unrated group on the next request.
- A changed rating moves the item to its new place on the next request.
- Another user's items never appear in the list.

## Out of scope

- The type filter. It is a separate task in `ROADMAP.md`.
- Sorting by any other field, such as title, completion date, update date, or oldest first. `PRD.md` already leaves these out.
- Sorting by more than one field. The client cannot choose the tie-break; it is always newest first.

## Open questions

None.
