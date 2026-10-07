# Security Specification — Smart Community Initiatives (`users/{userId}`)

## 1. Data Invariants
1. **Authentication Requirement:** No unauthenticated user may read or write any document in `/users/{userId}` or `/admins/{adminId}`.
2. **PII Isolation:** `/users/{userId}` contains PII (`email`, `name`). Only the document owner (`request.auth.uid == userId`) or a verified Administrator (`isAdmin()`) may `get` the user profile. Blanket `list` queries are forbidden.
3. **Self-Registration Role Lock:** A standard user creating `/users/{userId}` can only create their own document (`request.auth.uid == userId`) and must set `role == 'resident'` unless they are a verified Administrator (`isAdmin()`).
4. **Privilege Escalation Prevention:** A resident updating `/users/{userId}` cannot modify `role`, `email`, or `createdAt`; they may only update `name`.
5. **No Passwords in Firestore:** The schema strictly enforces `data.keys().hasOnly(['name', 'email', 'role', 'createdAt'])`, rejecting any `password` or shadow fields.
6. **Temporal Integrity:** `createdAt` must equal `request.time` on creation and remain immutable on update.

## 2. The "Dirty Dozen" Payloads
1. **Payload 1 (Unauthenticated Read):** `auth = null` attempting `get(/users/user_1)` -> `PERMISSION_DENIED`.
2. **Payload 2 (Cross-User PII Read):** `auth.uid = 'attacker'` attempting `get(/users/victim)` -> `PERMISSION_DENIED`.
3. **Payload 3 (Blanket List Scrape):** `auth.uid = 'resident_1'` attempting `list(/users)` -> `PERMISSION_DENIED`.
4. **Payload 4 (Identity Spoofing on Create):** `auth.uid = 'attacker'` attempting `create(/users/victim)` -> `PERMISSION_DENIED`.
5. **Payload 5 (Self-Assigned Admin Role on Create):** `auth.uid = 'resident_1'` attempting `create(/users/resident_1)` with `role: 'admin'` -> `PERMISSION_DENIED`.
6. **Payload 6 (Password Stored in Firestore / Shadow Field):** `create(/users/resident_1)` including `password: 'secret123'` -> `PERMISSION_DENIED`.
7. **Payload 7 (Forged Timestamp on Create):** `create(/users/resident_1)` with past/future `createdAt != request.time` -> `PERMISSION_DENIED`.
8. **Payload 8 (Privilege Escalation on Update):** `auth.uid = 'resident_1'` attempting `update(/users/resident_1)` changing `role` from `'resident'` to `'admin'` -> `PERMISSION_DENIED`.
9. **Payload 9 (Immutable Field Tampering on Update):** `auth.uid = 'resident_1'` attempting `update(/users/resident_1)` changing `email` or `createdAt` -> `PERMISSION_DENIED`.
10. **Payload 10 (Value Poisoning on Update):** `auth.uid = 'resident_1'` attempting `update(/users/resident_1)` with `name: 12345` or a 500-char string -> `PERMISSION_DENIED`.
11. **Payload 11 (Path Variable ID Poisoning):** `auth.uid = 'bad$id'` attempting `create(/users/bad$id)` with invalid characters -> `PERMISSION_DENIED`.
12. **Payload 12 (Unauthorized Profile Deletion):** `auth.uid = 'resident_1'` attempting `delete(/users/resident_1)` -> `PERMISSION_DENIED`.
