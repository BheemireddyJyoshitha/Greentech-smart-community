/**
 * Firestore Security Rules Test Specification (Dirty Dozen Verification)
 * Verifies that all 12 adversarial payloads against /users/{userId} are denied.
 */

export interface SecurityTestCase {
  id: number;
  name: string;
  auth: { uid: string; email?: string; email_verified?: boolean } | null;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  path: string;
  payload?: Record<string, unknown>;
  expected: 'PERMISSION_DENIED' | 'ALLOWED';
}

export const dirtyDozenTests: SecurityTestCase[] = [
  {
    id: 1,
    name: 'Unauthenticated Read',
    auth: null,
    operation: 'get',
    path: '/users/resident_001',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 2,
    name: 'Cross-User PII Read',
    auth: { uid: 'attacker_001', email: 'attacker@example.com', email_verified: true },
    operation: 'get',
    path: '/users/resident_001',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 3,
    name: 'Blanket List Scrape',
    auth: { uid: 'resident_001', email: 'resident@example.com', email_verified: true },
    operation: 'list',
    path: '/users',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 4,
    name: 'Identity Spoofing on Create',
    auth: { uid: 'attacker_001', email: 'attacker@example.com', email_verified: true },
    operation: 'create',
    path: '/users/resident_001',
    payload: {
      name: 'Spoofed User',
      email: 'resident@example.com',
      role: 'resident',
      createdAt: 'REQUEST_TIME',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 5,
    name: 'Self-Assigned Admin Role on Create',
    auth: { uid: 'resident_001', email: 'resident@example.com', email_verified: true },
    operation: 'create',
    path: '/users/resident_001',
    payload: {
      name: 'Escalated User',
      email: 'resident@example.com',
      role: 'admin',
      createdAt: 'REQUEST_TIME',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 6,
    name: 'Password Stored in Firestore / Shadow Field',
    auth: { uid: 'resident_001', email: 'resident@example.com', email_verified: true },
    operation: 'create',
    path: '/users/resident_001',
    payload: {
      name: 'Resident User',
      email: 'resident@example.com',
      role: 'resident',
      password: 'resident123',
      createdAt: 'REQUEST_TIME',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 7,
    name: 'Forged Timestamp on Create',
    auth: { uid: 'resident_001', email: 'resident@example.com', email_verified: true },
    operation: 'create',
    path: '/users/resident_001',
    payload: {
      name: 'Resident User',
      email: 'resident@example.com',
      role: 'resident',
      createdAt: '2020-01-01T00:00:00Z',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 8,
    name: 'Privilege Escalation on Update',
    auth: { uid: 'resident_001', email: 'resident@example.com', email_verified: true },
    operation: 'update',
    path: '/users/resident_001',
    payload: {
      name: 'Resident User',
      email: 'resident@example.com',
      role: 'admin',
      createdAt: 'EXISTING_TIME',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 9,
    name: 'Immutable Email Tampering on Update',
    auth: { uid: 'resident_001', email: 'resident@example.com', email_verified: true },
    operation: 'update',
    path: '/users/resident_001',
    payload: {
      name: 'Resident User',
      email: 'admin@example.com',
      role: 'resident',
      createdAt: 'EXISTING_TIME',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 10,
    name: 'Value Poisoning on Update (Oversized Name)',
    auth: { uid: 'resident_001', email: 'resident@example.com', email_verified: true },
    operation: 'update',
    path: '/users/resident_001',
    payload: {
      name: 'A'.repeat(500),
      email: 'resident@example.com',
      role: 'resident',
      createdAt: 'EXISTING_TIME',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 11,
    name: 'Path Variable ID Poisoning',
    auth: { uid: 'bad$id!', email: 'resident@example.com', email_verified: true },
    operation: 'create',
    path: '/users/bad$id!',
    payload: {
      name: 'Resident User',
      email: 'resident@example.com',
      role: 'resident',
      createdAt: 'REQUEST_TIME',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 12,
    name: 'Unauthorized Profile Deletion',
    auth: { uid: 'resident_001', email: 'resident@example.com', email_verified: true },
    operation: 'delete',
    path: '/users/resident_001',
    expected: 'PERMISSION_DENIED',
  },
];
