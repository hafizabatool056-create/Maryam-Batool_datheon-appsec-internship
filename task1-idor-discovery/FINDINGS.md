# Task 1: IDOR Discovery Findings

**Prepared by:** Maryam Batool | **Date:** 7 December 2026 | **Target:** local lab app, 127.0.0.1:3000

## Risk dashboard
| Severity | Findings |
|---|---|
| Critical | 0 |
| High | 1 |
| Medium | 0 |
| Low | 0 |
| Info | 0 |

## F-01: IDOR on GET /api/orders/:id
| Field | Detail |
|---|---|
| Severity | High |
| Category | OWASP API1: Broken Object Level Authorization |
| Affected component | GET /api/orders/{id} |
| Description | The endpoint verifies that the caller is logged in but never checks that the requested order belongs to them. Any valid token can read any order by changing the ID in the URL. |
| Steps to reproduce | 1. Log in as alice and capture her token. 2. Request GET /api/orders/101 (her own order, 200). 3. Change the ID to 102. 4. The server returns 200 with Bob's order, including his address. 5. Sweep IDs 1-200 with ffuf: orders 101-104 all return 200 for Alice's token, including Bob's orders 102 and 104. |
| Evidence | evidence/01-request.png, evidence/02-response.png, evidence/03-ffuf.png, evidence/03-ffuf.json, evidence/04-curl.png, evidence/05-http-history.png |
| Impact | Any authenticated user can read every customer's order, including item, total and home address (personal data). Sequential IDs make mass enumeration trivial (200 requests in about 1 second). |
| Remediation | Make ownership part of the lookup (id AND owner), return 404 when nothing matches, and add tests. Implemented in Task 2. |
| Status | Open (fixed in Task 2) |

## Additional observation
A request with no token returns 401, so authentication works. The flaw is missing authorization, not missing authentication.
