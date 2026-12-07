# Task 2: Fix BOLA/IDOR

**Prepared by:** Maryam Batool | **Date:** 7 December 2026

## Root cause
`GET /api/orders/:id` checked that the caller was logged in, but looked up the order by ID only. It never compared the order's `ownerId` to the authenticated user, so any valid token could read any order (OWASP API1: BOLA).

## Fix
Ownership is now part of the lookup, in `app/fixed/server.js`:

    const order = orders.find(
      o => o.id === Number(req.params.id) && o.ownerId === req.user.id
    );
    if (!order) return res.status(404).json({ error: 'Not found' });

- The `auth` middleware still returns 401 for a missing or invalid token.
- 404 (not 403) is returned when nothing matches, so an attacker cannot tell which order IDs exist.
- The vulnerable version is kept in `app/vulnerable/` so Task 1 evidence stays reproducible.

## Retest results
| Test case | Before fix | After fix |
|---|---|---|
| Alice reads her own order (101) | 200 | 200 |
| Alice reads Bob's order (102) | 200, Bob's data | 404 |
| Anonymous request to /api/orders/101 | 401 | 401 |
| ffuf sweep of IDs 1-200 with Alice's token | 101, 102, 103, 104 | 101, 103 only |

## Automated tests
Start the fixed app (`cd app/fixed && node server.js`), then run:

    node --test task2-bola-fix/tests/orders.test.js

Result: 3 pass, 0 fail.

## Evidence
evidence/01-own-order-200.png, 02-bob-order-404.png, 03-anonymous-401.png, 04-ffuf-after.png, 05-tests-pass.png
