# Notes: update a user (`PUT /users/:id`)

## Plan
I explored the repo in plan mode first and wrote a plan before changing any code:
add an `updateUser` helper to `db/store.js`, add a `PUT /:id` route in `routes/users.js`, then write these notes.
The first time I was asked to approve it, I rejected it and asked for the branch to be created first. After that I approved the plan unchanged.
The plan also covered the 404 and 400 cases the tests expect, and noted that CI runs lint as well as tests.

## Model
Claude Sonnet 5.5. The change is small and well specified by the tests, so a fast mid-size model was enough. A larger model would add cost without helping much here.

## Commits
Seven commits, one logical change each:
1. `updateUser` in the store: data access only, no HTTP concerns.
2. `PUT /users/:id`: validation, 404 handling, and the response. The tests for it go green here.
3. `NOTES.md`: first version.
4. `NOTES.md`: review and PR summary.
5. Move the `isNonEmptyString` helper to the top of the routes file (a pure move, no behavior change).
6. Email format validation on `PUT`.
7. Duplicate-email check on `PUT` (409), with `getUserByEmail` in the store.

Commits 5 to 7 implement the review findings, one per finding, so each can be reviewed or reverted on its own. This notes update is committed last.

## Review
I reviewed the diff myself and then ran a Claude review pass (checking bugs, edge cases, the not-found path and the validation). The review is done, and every issue it raised has been implemented. `npm test` (9/9) and `npm run lint` pass.

No bugs were found. Checked and fine:
- Validation runs before the lookup, so a missing field gives 400 and valid input for an unknown id gives 404.
- A missing body is safe: `express.json()` leaves `req.body` as `{}`.
- Non-numeric or fractional ids become `NaN` or a non-matching number and return 404.
- The route only reads `name` and `email`, so a client cannot change `id` through the body.
- Non-string and whitespace-only values return 400.

Issues the review raised, all now implemented:
- `isNonEmptyString` sat mid-file in `routes/users.js`; it is now at the top.
- Email format was not checked; `PUT` now returns 400 for an email that does not look like `something@something.tld`.
- Duplicate emails were not rejected; `PUT` now returns 409 if another user already has the email (case-insensitive). A user can keep their own email. This uses a new `getUserByEmail` helper in `db/store.js`.

Still open:
- `POST /users` does not check email format or duplicates, so create and update are inconsistent.
- The new 400 and 409 cases are not covered by tests (`tests/update-user.test.js` must not be edited).
- The duplicate check and the update are separate steps. That is safe in this single-threaded in-memory store, but a real database would need a unique constraint.

## Pull request summary
**Title:** Add `PUT /users/:id` to update a user

**What:**
- `updateUser(id, { name, email })` and `getUserByEmail(email)` in `db/store.js`. `updateUser` returns the updated user, or `undefined` for an unknown id.
- `PUT /users/:id` in `routes/users.js` returns 200 with the user, 400 for a missing or invalid `name`/`email` (including a malformed email), 404 for an unknown user, and 409 if another user already has the email.
- `NOTES.md` covers the plan, model choice, commit split and review.

**Why:** the users resource could create and read users but not update them.

**How to test:** run `npm test` and `npm run lint`, then try:
- `PUT /users/1` with valid `name` and `email` returns 200, and a later `GET /users/1` shows the change.
- `PUT /users/1` with only `name` returns 400.
- `PUT /users/1` with an invalid email such as `a@b` returns 400.
- `PUT /users/1` with user 2's email (any letter case) returns 409.
- `PUT /users/9999` with valid input returns 404.
- `PUT /users/abc` returns 404.

**Out of scope:** applying the email checks to `POST /users`, partial updates (PATCH).
