# Security Specification — AI Code Tutor

## 1. Data Invariants
1. **Owner-Only Student Profile**: Every document at `/students/{studentId}` has `studentId == request.auth.uid` and `data.uid == request.auth.uid`.
2. **Subcollection Master Gate**: Every document in `/students/{studentId}/activities/{activityId}` and `/students/{studentId}/drafts/{draftId}` requires the parent `/students/{studentId}` document to exist and belong to `request.auth.uid`.
3. **Verified Identity**: All writes require `request.auth != null && request.auth.token.email_verified == true`.
4. **Immutable Ownership & Timestamps**: `uid` and `createdAt` cannot be changed after creation; `createdAt` and `updatedAt` must equal `request.time`.
5. **Strict Size & Array Bounds**: Strings have strict `.size()` limits; arrays (`completedTopics`, `solvedProblemIds`, `attemptedProblemIds`) are bounded (`<= 120` or `<= 150`) and first-element type checked when non-empty.
6. **Zero Shadow Fields**: Every create checks `keys().hasAll(...) && keys().hasOnly(...)` and every update uses explicit `affectedKeys().hasOnly(...)` action branches.

## 2. Dirty Dozen Adversarial Payloads
1. Unauthenticated read of `/students/alice` -> PERMISSION_DENIED
2. Cross-user read of `/students/bob` by `alice` -> PERMISSION_DENIED
3. Unverified email write to `/students/alice` (`email_verified: false`) -> PERMISSION_DENIED
4. Identity spoofing (`uid: "bob"` inside `/students/alice`) -> PERMISSION_DENIED
5. Shadow field injection (`isAdmin: true`) on `/students/alice` create -> PERMISSION_DENIED
6. Client-forged timestamp (`createdAt` != `request.time`) -> PERMISSION_DENIED
7. Oversized path ID (> 128 chars or invalid chars) -> PERMISSION_DENIED
8. Unbounded array poisoning (`completedTopics` size 200) -> PERMISSION_DENIED
9. Mutating immutable `uid` or `createdAt` on `/students/alice` update -> PERMISSION_DENIED
10. Blank `list` query on `/students` -> PERMISSION_DENIED (no collection-wide listing allowed)
11. Orphan activity write when parent `/students/alice` does not exist -> PERMISSION_DENIED
12. Oversized code draft (> 25000 chars) on `/students/alice/drafts/playground` -> PERMISSION_DENIED
