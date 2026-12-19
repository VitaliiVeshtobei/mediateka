# mediateka: product requirements

## What it is and for whom

mediateka is a REST API for a person who wants to keep a personal list of books, movies, series and games. For each item they record a status and, when they finish it, a rating. There is no frontend. Clients use `curl` or any HTTP client. This is a learning project, and all demo data is fictional.

## Features

- Accounts: register, log in, log out, and get the current user.
- Media list: create, read, update and delete items. List items with pagination and a filter by status.
- Privacy: each user sees and changes only their own items.

## Business rules

The user confirmed every rule below on 2026-12-19.

### Media items

- An item has a title, a type, a status, a rating and a completion date.
- Type is one of: `book`, `movie`, `series`, `game`. The type may change after the item is created.
- Status is one of: `planned`, `in_progress`, `completed`. A new item without a status is `planned`.
- The title is trimmed and must be 1 to 100 characters long. The 100-character limit is a product rule.
- The same title and type may appear more than once for one user.
- An update must change at least one field. Unknown fields are rejected.

### Completion and rating

- The rating is a whole number from 1 to 5. Halves and 0 are not allowed.
- Only a completed item may have a rating. Sending a rating for any other status is an error.
- Completing an item without a rating is allowed.
- A rating can be changed but not removed while the item stays completed.
- When an item becomes completed, its completion date is set to the current time. This also happens when it is completed again. The client cannot set this date.
- While an item stays completed, it keeps its completion date. It also keeps its rating unless a new rating is sent.
- When an item leaves the completed status, its rating and completion date are cleared for good.

### List

- The only filter is by status. A filter by type is planned in `ROADMAP.md`. Its rules are not decided yet.
- Items are listed newest first unless the client asks for a sort by rating.
- The list can be sorted by rating, highest first or lowest first. The rules are in `specs/sort-by-rating.md`. The sort is in progress in `ROADMAP.md`.
- Page size defaults to 20 and can be at most 100. Pages start at 1.
- A page past the last one returns an empty list.

### Ownership

- Another user's item is reported as not found.

### Accounts and sessions

- The email is stored in lowercase and must be unique.
- A password must be at least 8 characters long. There is no maximum length and no complexity rule.
- A wrong password and an unknown email give the same error.
- Registering logs the new user in.
- A session lasts 7 days from login or registration and is not extended.
- A user may have any number of sessions.
- Logging out ends the current session.

### API

- API messages are in English.

## Out of scope

These features are not planned:

- Search by title in the list.
- Sort orders other than newest first and by rating.
- Account deletion, password change and email verification.

## Open questions

None. The next plans are in `ROADMAP.md`.
