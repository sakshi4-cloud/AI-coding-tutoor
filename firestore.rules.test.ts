/**
 * Payload-First Security Test Specification for AI Code Tutor Firestore Rules.
 * Run against Firebase Emulator Suite when testing locally.
 */
export const DIRTY_DOZEN_CASES = [
  { id: 1, description: 'Unauthenticated read on /students/alice', expect: 'PERMISSION_DENIED' },
  { id: 2, description: 'Cross-user read on /students/bob as alice', expect: 'PERMISSION_DENIED' },
  { id: 3, description: 'Unverified email write on /students/alice', expect: 'PERMISSION_DENIED' },
  { id: 4, description: 'UID mismatch in payload on create', expect: 'PERMISSION_DENIED' },
  { id: 5, description: 'Shadow field injection (isAdmin: true)', expect: 'PERMISSION_DENIED' },
  { id: 6, description: 'Forged createdAt timestamp != request.time', expect: 'PERMISSION_DENIED' },
  { id: 7, description: 'Invalid path document ID', expect: 'PERMISSION_DENIED' },
  { id: 8, description: 'Oversized completedTopics array > 120', expect: 'PERMISSION_DENIED' },
  { id: 9, description: 'Immutable uid mutation on update', expect: 'PERMISSION_DENIED' },
  { id: 10, description: 'Collection-wide list query on /students', expect: 'PERMISSION_DENIED' },
  { id: 11, description: 'Orphaned activity creation without parent student doc', expect: 'PERMISSION_DENIED' },
  { id: 12, description: 'Oversized code draft > 25000 bytes', expect: 'PERMISSION_DENIED' },
] as const;
