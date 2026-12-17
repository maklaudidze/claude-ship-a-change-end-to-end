# Notes: update a user (`PUT /users/:id`)

## Plan
I explored the repo in plan mode first and wrote a plan before changing any code:
add an `updateUser` helper to `db/store.js`, add a `PUT /:id` route in `routes/users.js`, then write these notes.
The first time I was asked to approve it, I rejected it and asked for the branch to be created first. After that I approved the plan unchanged.
The plan also covered the 404 and 400 cases the tests expect, and noted that CI runs lint as well as tests.

## Model
Claude Sonnet 5.5. The change is small and well specified by the tests, so a fast mid-size model was enough. A larger model would add cost without helping much here.

## Commits
Three commits, one logical change each:
1. `updateUser` in the store: data access only, no HTTP concerns.
2. `PUT /users/:id`: validation, 404 handling, and the response. The tests for it go green here.
3. `NOTES.md`.

Splitting the store from the route keeps each diff easy to read and revert on its own.

## Review
I checked the diff myself for bugs and edge cases, and ran `npm test` and `npm run lint`.
- Validation runs before the lookup, so a missing field on a real user gives 400, and valid input for an unknown id gives 404.
- Whitespace-only and non-string values (numbers, arrays) are rejected with 400. This is stricter than the existing POST route, which only checks for falsy values.
- A non-numeric id becomes `NaN`, matches no user, and returns 404, the same as GET.
- Not handled: duplicate emails are not checked, and partial updates (PATCH) are out of scope. POST doesn't check duplicates either, so I kept the behavior consistent.
- This was a self-review, not an independent one. Run a separate review pass before opening the PR if you want a second opinion.

## Final review summary
No bugs found in the diff; `npm test` (9/9) and `npm run lint` pass.

Checked:
- Validation runs before the lookup, so a missing field gives 400 and valid input for an unknown id gives 404.
- A missing body is safe: `express.json()` leaves `req.body` as `{}`.
- Non-numeric or fractional ids become `NaN` or a non-matching number and return 404.
- The route only reads `name` and `email`, so a client cannot change `id` through the body.
- Non-string and whitespace-only values return 400.

Minor, left as is:
- Email format is not checked and duplicate emails are not rejected (POST doesn't either).
- The 400 message differs from POST's, but is more precise.
- `isNonEmptyString` sits mid-file in `routes/users.js`; it would be tidier at the top.

## Pull request summary
**Title:** Add `PUT /users/:id` to update a user

**What:**
- `updateUser(id, { name, email })` in `db/store.js` returns the updated user, or `undefined` for an unknown id.
- `PUT /users/:id` in `routes/users.js` returns 200 with the user, 400 for a missing or invalid `name`/`email`, and 404 for an unknown user.
- `NOTES.md` covers the plan, model choice, commit split and review.

**Why:** the users resource could create and read users but not update them.

**How to test:** run `npm test` and `npm run lint`, then try:
- `PUT /users/1` with valid `name` and `email` returns 200, and a later `GET /users/1` shows the change.
- `PUT /users/1` with only `name` returns 400.
- `PUT /users/9999` with valid input returns 404.
- `PUT /users/abc` returns 404.

**Out of scope:** email format validation, duplicate-email checks, partial updates (PATCH).
