# Security Specification: Showcase (SMK Telkom Sidoarjo)

## 1. Data Invariants
- A user document can only be created or modified by the authenticated user whose `request.auth.uid == userId`.
- Projects can be read publicly if `status == 'approved'`, or by the author/mentor/admin if still in `draft`, `in_review`, or `needs_revision`.
- Project creation requires authenticated user with valid authorId matching `request.auth.uid`.
- Updating project assessment/approval states (`approved`, `needs_revision`, `revisionNotes`, `isFeatured`, `isHeroShowcase`) is restricted to teachers/mentors or administrators.
- Assessments can only be created and updated by assigned mentors or administrators. Public / Students can read published assessments for their projects.

## 2. Dirty Dozen Vulnerability Scenarios
1. **Unauthenticated Project Creation**: Anonymous user tries to inject project (`request.auth == null`). Rejected.
2. **Author Spoofing**: Student Alice sets `authorId: 'bob'` on project creation. Rejected.
3. **Self-Approval Exploit**: Student attempts to change project status directly from `in_review` to `approved`. Rejected.
4. **Junk Field Injection**: Payload contains undocumented fields like `__injected_backdoor`. Rejected by strict field validations.
5. **Score Tampering**: Student attempts to edit `assessments/{assessmentId}` to give themselves 100/100. Rejected.
6. **Hero Banner Hijack**: Student attempts to toggle `isHeroShowcase: true` without mentor/admin approval. Rejected.
7. **Cross-User Profile Overwrite**: User A tries to overwrite User B's profile document. Rejected.
8. **Malicious ID Poisoning**: Document ID containing path traversal symbols or invalid characters. Rejected by `isValidId`.
9. **Unbounded Payload DOS**: Title or description exceeding maximum allowable character lengths. Rejected.
10. **Terminal State Lock Bypass**: Overwriting finalized or archived rubric without proper authority. Rejected.
11. **PII Scraping**: Attempting to query private email addresses of unapproved candidates without authorization. Rejected.
12. **Draft Project Snooping**: External guest attempting to list unapproved drafts before mentor review. Rejected.
