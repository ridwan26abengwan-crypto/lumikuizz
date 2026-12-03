# Security Specification (Lumikuis Firestore)

## 1. Data Invariants
1. **Admin Authority**: Only the verified Guru Kelas (`rdwanwannn@gmail.com` with `email_verified == true` or UID present in `/admins/{uid}`) may mutate `/classroomSettings/global`, `/chapterConfigs/{chapterId}`, `/registeredWhitelist/{slug}`, delete `/quizResults/{resultId}`, or modify student `status` (`Aktif`/`Diblokir`) and `teacherNote`.
2. **Student Ownership & Non-Escalation**: A signed-in student (`request.auth.token.email_verified == true`) may only create/update their own `/students/{uid}` document (`studentId == request.auth.uid` and `ownerUid == request.auth.uid`), initialized with `status == 'Aktif'` and `teacherNote == ''`, and may never modify `status`, `teacherNote`, `ownerUid`, or `joinedAt`.
3. **Blocked Student & Closed Quiz Enforcement**: A student whose `/students/{uid}` record has `status == 'Diblokir'`, or when `/classroomSettings/global` has `quizAccessOpen == false`, is blocked at the Firestore rule layer from creating new `/quizResults/{resultId}` or `/leaderboard/{resultId}` documents.
4. **Atomic Quiz Result + Leaderboard Sync**: Every `/quizResults/{resultId}` write must match `ownerUid == request.auth.uid`, `completedAt == request.time`, valid score bounds (`0 <= percentageScore <= 90`), bounded `answers` array (`<= 10`), and pair atomically with `/leaderboard/{resultId}` via `existsAfter` / `getAfter`.
5. **No Blanket List / No PII Exposure**: Neither `/students` nor `/quizResults` stores emails, and `allow list` restricts non-admins strictly to `resource.data.ownerUid == request.auth.uid`.

## 2. The "Dirty Dozen" Payloads (Expected: PERMISSION_DENIED)
1. **Unauthenticated read/write** (`request.auth == null`) on `/students/u1` or `/quizResults/q1`.
2. **Unverified email write** (`email_verified: false`) attempting to create `/students/u1` or `/quizResults/q1`.
3. **Admin email spoof** (`email: "rdwanwannn@gmail.com"`, `email_verified: false`) updating `/classroomSettings/global`.
4. **Student self-unblock**: Blocked student updating `/students/{uid}` with `{ status: "Aktif" }`.
5. **Student self-privilege / teacherNote tamper**: Student creating `/students/{uid}` with `{ status: "Diblokir", teacherNote: "Override" }` or updating `teacherNote`.
6. **Cross-user student write**: Student `uidA` creating or updating `/students/uidB` (`ownerUid: "uidA"` or `"uidB"`).
7. **Shadow field injection**: Payload on `/quizResults/r1` containing an extra ghost field `{ isAdminApproved: true }`.
8. **Score tampering**: Payload on `/quizResults/r1` with `{ percentageScore: 100 }` (> 90) or `{ totalPoints: 9999 }` (> 500).
9. **Client timestamp forgery**: Payload on `/quizResults/r1` with a past/future `completedAt` not equal to `request.time`.
10. **ID poisoning**: Document ID `/quizResults/../../admins/hacker` or 500-character junk ID failing `isValidId()`.
11. **Unbounded array / DoW payload**: Payload on `/quizResults/r1` with `answers.size() > 10` or `studentName.size() > 50`.
12. **Orphaned leaderboard write**: Creating `/leaderboard/fake1` without an atomic `/quizResults/fake1` document in the same batch (`!existsAfter`).
