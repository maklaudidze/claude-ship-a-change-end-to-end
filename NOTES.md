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
