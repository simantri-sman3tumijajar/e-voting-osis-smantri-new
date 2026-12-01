# Security Specification: eOSIS Real-Time Firestore Architecture

## 1. Data Invariants
1. **Default-Deny Baseline**: Any collection or path not explicitly declared (`settings`, `classes`, `students`, `staff`, `candidates`, `votes`, `announcements`, `admin_users`, `test`) is denied all reads and writes.
2. **ID Poisoning Prevention**: Every single-document operation (`get`, `create`, `update`, `delete`) enforces `isValidId(id)` (`^[a-zA-Z0-9_\-]+$` and length `<= 128`).
3. **Strict Schema & Zero Shadow Fields**: Every collection's `create` and `update` path enforces `isValid[Entity](incoming())` with `keys().hasAll(...)` and `keys().hasOnly(...)`, strict primitive types, and explicit `.size()` bounds on every string and array.
4. **Ballot Immutability & Atomic Tally**:
   - `/votes/{voteId}` documents cannot be updated (`allow update: if false`).
   - Creating a vote requires the target `/candidates/{candidateId}` to exist AND requires `getAfter(...)` on that candidate's `votes_count` to increment by exactly `+1` in the same atomic transaction.
5. **Voter Double-Vote Guard**: Casting a vote transitions `has_voted` strictly from `false` to `true` via an `affectedKeys().hasOnly(['has_voted', 'voted_at'])` branch.
6. **Bounded Arrays & Base64 Guard**: Candidate `mission` and `programs` lists are bounded to `<= 50` items (`<= 1000` chars checked on first item), and `school_logo` / `photo_url` are capped at `500,000` bytes.
7. **Deployment Note**: Because voter and panitia authentication currently uses application-level credential records rather than Firebase Auth tokens, the app must read and manage election collections without `request.auth != null`. Before broad untrusted public deployment, administrators are strongly advised to migrate admin operations to Firebase Auth custom verification.

## 2. The "Dirty Dozen" Adversarial Payloads (Must Return PERMISSION_DENIED)
1. **Oversized Document ID**: `POST /students/aaaa...(>128 chars)...` -> rejected by `isValidId(studentId)`.
2. **Invalid Character ID Poisoning**: `PUT /classes/kelas.10$ipa` -> rejected by `isValidId(classId)` regex `^[a-zA-Z0-9_\-]+$`.
3. **Shadow Field Injection on Create**: `POST /students/std-evil` with `{ ..., isAdmin: true }` -> rejected by `data.keys().hasOnly(...)`.
4. **Shadow Field Injection on Update**: `PATCH /candidates/cand-1` with `{ votes_count: 99, hacked: true }` -> rejected by `affectedKeys().hasOnly(...)` and `isValidCandidate`.
5. **Negative Vote Manipulation**: `PATCH /candidates/cand-1` with `{ votes_count: -50 }` -> rejected by `data.votes_count is int && data.votes_count >= 0`.
6. **Orphan / Fake Ballot Creation**: `POST /votes/v-fake` with `candidate_id: "non-existent"` or without incrementing candidate `votes_count` by 1 in the same transaction -> rejected by `exists()` and `getAfter()` atomicity gate.
7. **Ballot Tampering (Update Vote Record)**: `PATCH /votes/v-1` changing `candidate_id` -> rejected by `allow update: if false`.
8. **Invalid Voting Status Enum**: `PUT /settings/global` with `{ voting_status: "hacked" }` -> rejected by `voting_status in ['upcoming', 'open', 'closed', 'paused']`.
9. **Oversized Logo / Photo Payload (Denial of Wallet)**: `PUT /settings/global` with `school_logo` string of `1,000,000` chars -> rejected by `data.school_logo.size() <= 500000`.
10. **Unbounded Candidate Mission Array**: `POST /candidates/cand-9` with 100 items in `mission` -> rejected by `data.mission.size() <= 50`.
11. **Malformed Array Element Type**: `POST /candidates/cand-9` with `mission: [12345]` -> rejected by `data.mission[0] is string`.
12. **Immutable ID Mutation on Update**: `PUT /students/std-1` changing `id` field in body to `"std-999"` -> rejected by `incoming().id == existing().id` and `incoming().id == studentId`.
