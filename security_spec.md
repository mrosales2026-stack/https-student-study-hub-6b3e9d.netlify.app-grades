# StudyHub Security Specification (Phase 0)

## 1. Data Invariants
1. **Identity Ownership**: Every document under `/users/{userId}` and its subcollections (`private/info`, `tasks`, `notes`, `studySessions`, `progress`, `transcripts`) belongs strictly to the authenticated, email-verified user whose `request.auth.uid == userId`.
2. **PII Isolation**: User email addresses are stored exclusively in `/users/{userId}/private/info` and are readable/writable only by the owning user.
3. **Immutable Ownership & Creation Timestamps**: `uid`, `ownerId`, and `createdAt` cannot be modified after creation. `createdAt` and `updatedAt` must equal `request.time`.
4. **Path Variable Hardening**: Every document ID (`userId`, `taskId`, `noteId`, `sessionId`, `itemId`, `semesterId`) must satisfy `^[a-zA-Z0-9_\\-]+$` and max length 128.
5. **Bounded Payloads**: All strings and arrays have strict max lengths (`title <= 160`, `content <= 4000`, `courses.size() <= 15`) and exact key allowlists (`hasAll` + `hasOnly` on create, `affectedKeys().hasOnly(...)` on update).

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Unauthenticated Read/Write**: `request.auth == null` reading `/users/u1/tasks/t1` -> `PERMISSION_DENIED`.
2. **Unverified Email Write**: `request.auth.token.email_verified == false` writing `/users/u1/tasks/t1` -> `PERMISSION_DENIED`.
3. **Cross-User Read (PII Leak)**: `u2` reading `/users/u1/private/info` -> `PERMISSION_DENIED`.
4. **Cross-User List Scraping**: `u2` listing `/users/u1/tasks` -> `PERMISSION_DENIED`.
5. **OwnerId Spoofing on Create**: `u1` creating `/users/u1/tasks/t1` with `ownerId: "u2"` -> `PERMISSION_DENIED`.
6. **Ghost Field / Shadow Update**: `u1` updating `/users/u1` with extra key `isAdmin: true` -> `PERMISSION_DENIED`.
7. **Timestamp Forgery**: `u1` creating `/users/u1/tasks/t1` with client-supplied past `createdAt` != `request.time` -> `PERMISSION_DENIED`.
8. **Immutable Field Mutation**: `u1` updating `/users/u1/tasks/t1` to change `ownerId` or `createdAt` -> `PERMISSION_DENIED`.
9. **Path ID Poisoning**: `u1` creating `/users/u1/tasks/invalid$id!` or 1.5KB ID -> `PERMISSION_DENIED`.
10. **Oversized Content Payload**: `u1` creating `/users/u1/notes/n1` with `content` length > 4000 -> `PERMISSION_DENIED`.
11. **Invalid Enum Status**: `u1` creating `/users/u1/tasks/t1` with `status: "archived"` -> `PERMISSION_DENIED`.
12. **Unbounded Array Exhaustion**: `u1` writing `/users/u1/transcripts/s1` with 20 courses (> 15 max) -> `PERMISSION_DENIED`.
