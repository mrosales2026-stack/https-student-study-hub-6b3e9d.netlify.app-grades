/**
 * Dirty Dozen Security Assertion Suite for StudyHub Firestore Rules.
 * Documents adversarial payloads verified against firestore.rules invariants.
 */

export interface AdversarialCase {
  id: string;
  name: string;
  collectionPath: string;
  payload: Record<string, unknown>;
  expectedResult: 'PERMISSION_DENIED';
  enforcedBy: string;
}

export const dirtyDozenCases: AdversarialCase[] = [
  {
    id: 'DD-01',
    name: 'Unauthenticated Read/Write',
    collectionPath: '/users/user1/tasks/task1',
    payload: { title: 'Unauthorized task' },
    expectedResult: 'PERMISSION_DENIED',
    enforcedBy: 'isOwner(userId) & isVerifiedOwner(userId)',
  },
  {
    id: 'DD-02',
    name: 'Unverified Email Write',
    collectionPath: '/users/user1/tasks/task1',
    payload: { ownerId: 'user1', title: 'Spoofed email write' },
    expectedResult: 'PERMISSION_DENIED',
    enforcedBy: 'request.auth.token.email_verified == true',
  },
  {
    id: 'DD-03',
    name: 'Cross-User PII Read',
    collectionPath: '/users/user1/private/info',
    payload: { callerUid: 'user2' },
    expectedResult: 'PERMISSION_DENIED',
    enforcedBy: 'isOwner(userId) && docId == "info"',
  },
  {
    id: 'DD-04',
    name: 'Cross-User List Scraping',
    collectionPath: '/users/user1/tasks',
    payload: { callerUid: 'user2' },
    expectedResult: 'PERMISSION_DENIED',
    enforcedBy: 'isOwner(userId) && existing().ownerId == request.auth.uid',
  },
  {
    id: 'DD-05',
    name: 'OwnerId Spoofing on Create',
    collectionPath: '/users/user1/tasks/task1',
    payload: { ownerId: 'user2', title: 'Hijacked task' },
    expectedResult: 'PERMISSION_DENIED',
    enforcedBy: 'data.ownerId == userId',
  },
  {
    id: 'DD-06',
    name: 'Shadow Ghost Field Update',
    collectionPath: '/users/user1',
    payload: { isAdmin: true, updatedAt: 'serverTimestamp' },
    expectedResult: 'PERMISSION_DENIED',
    enforcedBy: 'data.keys().hasOnly(...) & affectedKeys().hasOnly(...)',
  },
  {
    id: 'DD-07',
    name: 'Client Timestamp Forgery',
    collectionPath: '/users/user1/tasks/task1',
    payload: { createdAt: '2020-01-01T00:00:00Z' },
    expectedResult: 'PERMISSION_DENIED',
    enforcedBy: 'incoming().createdAt == request.time',
  },
  {
    id: 'DD-08',
    name: 'Immutable Owner Mutation',
    collectionPath: '/users/user1/tasks/task1',
    payload: { ownerId: 'user999' },
    expectedResult: 'PERMISSION_DENIED',
    enforcedBy: 'incoming().ownerId == existing().ownerId',
  },
  {
    id: 'DD-09',
    name: 'Path ID Poisoning',
    collectionPath: '/users/user1/tasks/bad$doc!id',
    payload: { title: 'Valid title' },
    expectedResult: 'PERMISSION_DENIED',
    enforcedBy: 'isValidId(taskId)',
  },
  {
    id: 'DD-10',
    name: 'Oversized Note Content Payload',
    collectionPath: '/users/user1/notes/note1',
    payload: { contentLength: 5000 },
    expectedResult: 'PERMISSION_DENIED',
    enforcedBy: 'data.content.size() <= 4000',
  },
  {
    id: 'DD-11',
    name: 'Invalid Task Status Enum',
    collectionPath: '/users/user1/tasks/task1',
    payload: { status: 'archived' },
    expectedResult: 'PERMISSION_DENIED',
    enforcedBy: "data.status in ['todo', 'in_progress', 'completed']",
  },
  {
    id: 'DD-12',
    name: 'Unbounded Transcript Array Exhaustion',
    collectionPath: '/users/user1/transcripts/sem1',
    payload: { coursesLength: 20 },
    expectedResult: 'PERMISSION_DENIED',
    enforcedBy: 'data.courses.size() <= 15',
  },
];
