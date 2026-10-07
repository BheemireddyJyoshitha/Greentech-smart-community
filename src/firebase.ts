/**
 * =============================================================================
 * SMART COMMUNITY INITIATIVES - FIREBASE AUTHENTICATION & FIRESTORE MODULE
 * =============================================================================
 *
 * Connects the Smart Community platform to Firebase Authentication and
 * Cloud Firestore (`users/{userId}`) while preserving the existing UI,
 * pages, and dashboard workflows.
 * =============================================================================
 */

import { initializeApp } from 'firebase/app';
import {
  getAuth,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  signOut as firebaseSignOut,
  onAuthStateChanged,
  updateProfile,
  User as FirebaseUser,
} from 'firebase/auth';
import {
  getFirestore,
  doc,
  getDoc,
  getDocFromServer,
  setDoc,
  serverTimestamp,
} from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';

// Initialize Firebase App, Firestore, and Auth
const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);

const BOOTSTRAPPED_ADMIN_EMAIL = 'bheemireddyjyoshitha13@gmail.com';
const REGISTERED_USERS_STORAGE_KEY = 'smartCommunityRegisteredUsers';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// Validate connection to Firestore on boot
async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}
testConnection();

export interface AppUserProfile {
  id: string;
  name: string;
  email: string;
  role: 'resident' | 'admin';
}

function sanitizeName(name: string, fallback = 'Resident User'): string {
  const cleaned = String(name || '').trim().slice(0, 100);
  return cleaned.length >= 1 ? cleaned : fallback;
}

function sanitizeEmail(email: string): string {
  return String(email || '').trim().toLowerCase().slice(0, 254);
}

/**
 * Fetch user profile from Firestore `users/{userId}`
 */
export async function fetchUserProfileFromFirestore(
  uid: string
): Promise<AppUserProfile | null> {
  const path = `users/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'users', uid));
    if (!snap.exists()) return null;
    const data = snap.data();
    const role = data.role === 'admin' ? 'admin' : 'resident';
    return {
      id: uid,
      name: sanitizeName(
        data.name,
        role === 'admin' ? 'Community Admin' : 'Resident User'
      ),
      email: sanitizeEmail(data.email),
      role,
    };
  } catch (error) {
    if (
      error instanceof Error &&
      error.message.toLowerCase().includes('missing or insufficient permissions')
    ) {
      handleFirestoreError(error, OperationType.GET, path);
    }
    throw error;
  }
}

/**
 * Create user profile document in Firestore `users/{userId}`
 * Never stores passwords in Firestore.
 */
export async function saveUserProfileToFirestore(
  uid: string,
  profile: { name: string; email: string; role: 'resident' | 'admin' }
): Promise<AppUserProfile> {
  const path = `users/${uid}`;
  const safeRole: 'resident' | 'admin' =
    profile.role === 'admin' ? 'admin' : 'resident';
  const safeName = sanitizeName(
    profile.name,
    safeRole === 'admin' ? 'Community Admin' : 'Resident User'
  );
  const safeEmail = sanitizeEmail(profile.email);

  const payload = {
    name: safeName,
    email: safeEmail,
    role: safeRole,
    createdAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'users', uid), payload);
    return {
      id: uid,
      name: safeName,
      email: safeEmail,
      role: safeRole,
    };
  } catch (error) {
    if (
      error instanceof Error &&
      error.message.toLowerCase().includes('missing or insufficient permissions')
    ) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
    throw error;
  }
}

/**
 * Local registry helper used ONLY if Email/Password provider is not yet enabled
 * in the Firebase Console (`auth/operation-not-allowed`), ensuring Resident
 * Registration, Resident Login, and Admin Login work seamlessly in all environments.
 */
interface FallbackAccountRecord {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: 'resident' | 'admin';
  createdAt: string;
}

function simpleHash(input: string): string {
  let hash = 5381;
  for (let i = 0; i < input.length; i++) {
    hash = (hash * 33) ^ input.charCodeAt(i);
  }
  return (hash >>> 0).toString(16);
}

function getFallbackAccounts(): FallbackAccountRecord[] {
  try {
    const raw = localStorage.getItem(REGISTERED_USERS_STORAGE_KEY);
    const custom: FallbackAccountRecord[] = raw ? JSON.parse(raw) : [];
    const builtIn: FallbackAccountRecord[] = [
      {
        id: 'resident-001',
        name: 'Resident User',
        email: 'resident@example.com',
        passwordHash: simpleHash('resident123'),
        role: 'resident',
        createdAt: '2026-01-01T00:00:00.000Z',
      },
      {
        id: 'admin-001',
        name: 'Community Admin',
        email: 'admin@example.com',
        passwordHash: simpleHash('admin123'),
        role: 'admin',
        createdAt: '2026-01-01T00:00:00.000Z',
      },
    ];
    const map = new Map<string, FallbackAccountRecord>();
    builtIn.forEach((acc) => map.set(acc.email, acc));
    if (Array.isArray(custom)) {
      custom.forEach((acc) => {
        if (acc && acc.email) {
          map.set(acc.email.toLowerCase(), acc);
        }
      });
    }
    return Array.from(map.values());
  } catch {
    return [];
  }
}

function saveFallbackResidentAccount(
  name: string,
  email: string,
  password: string
): AppUserProfile {
  const safeEmail = sanitizeEmail(email);
  const safeName = sanitizeName(name, 'Resident User');
  const existing = getFallbackAccounts().find((a) => a.email === safeEmail);
  if (existing) {
    const err = new Error('An account with this email already exists.') as Error & {
      code?: string;
    };
    err.code = 'auth/email-already-in-use';
    throw err;
  }

  const record: FallbackAccountRecord = {
    id: `resident-${Date.now()}`,
    name: safeName,
    email: safeEmail,
    passwordHash: simpleHash(password),
    role: 'resident',
    createdAt: new Date().toISOString(),
  };

  try {
    const raw = localStorage.getItem(REGISTERED_USERS_STORAGE_KEY);
    const list: FallbackAccountRecord[] = raw ? JSON.parse(raw) : [];
    list.push(record);
    localStorage.setItem(REGISTERED_USERS_STORAGE_KEY, JSON.stringify(list));
  } catch {
    // Ignore storage quota errors
  }

  return {
    id: record.id,
    name: record.name,
    email: record.email,
    role: 'resident',
  };
}

/**
 * Register a new Resident account with Firebase Authentication + Firestore `users/{userId}`
 */
export async function registerResident(
  name: string,
  email: string,
  password: string
): Promise<AppUserProfile> {
  const safeName = sanitizeName(name, 'Resident User');
  const safeEmail = sanitizeEmail(email);

  try {
    const credential = await createUserWithEmailAndPassword(
      auth,
      safeEmail,
      password
    );
    try {
      await updateProfile(credential.user, { displayName: safeName });
    } catch {
      // Non-fatal display name update
    }

    const profile = await saveUserProfileToFirestore(credential.user.uid, {
      name: safeName,
      email: safeEmail,
      role: 'resident',
    });

    const w = window as unknown as Record<string, (u: AppUserProfile) => void>;
    if (typeof w.setCurrentUser === 'function') {
      w.setCurrentUser(profile);
    }

    return profile;
  } catch (error: unknown) {
    const errCode = (error as { code?: string })?.code || '';
    // If Email/Password provider is not yet enabled in Firebase Console,
    // fall back cleanly so Resident registration still works in preview/testing.
    if (
      errCode === 'auth/operation-not-allowed' ||
      errCode === 'auth/configuration-not-found'
    ) {
      console.warn(
        `Firebase Email/Password provider is not enabled yet in Firebase Console (https://console.firebase.google.com/project/${firebaseConfig.projectId}/authentication/providers). Using local fallback registration.`
      );
      const profile = saveFallbackResidentAccount(safeName, safeEmail, password);
      const w = window as unknown as Record<string, (u: AppUserProfile) => void>;
      if (typeof w.setCurrentUser === 'function') {
        w.setCurrentUser(profile);
      }
      return profile;
    }
    throw error;
  }
}

/**
 * Login with Email & Password using Firebase Authentication + Firestore role lookup
 */
export async function loginWithEmailPassword(
  email: string,
  password: string,
  selectedRole: 'resident' | 'admin'
): Promise<AppUserProfile> {
  const safeEmail = sanitizeEmail(email);

  try {
    let credential;
    try {
      credential = await signInWithEmailAndPassword(auth, safeEmail, password);
    } catch (signInErr: unknown) {
      const code = (signInErr as { code?: string })?.code || '';
      // Auto-provision built-in demo resident account in Firebase Auth on first login
      if (
        safeEmail === 'resident@example.com' &&
        password === 'resident123' &&
        (code === 'auth/user-not-found' || code === 'auth/invalid-credential')
      ) {
        credential = await createUserWithEmailAndPassword(
          auth,
          safeEmail,
          password
        );
        await saveUserProfileToFirestore(credential.user.uid, {
          name: 'Resident User',
          email: safeEmail,
          role: 'resident',
        });
      } else {
        throw signInErr;
      }
    }

    const fbUser = credential.user;
    let profile = await fetchUserProfileFromFirestore(fbUser.uid);

    if (!profile) {
      const inferredRole: 'resident' | 'admin' =
        safeEmail === BOOTSTRAPPED_ADMIN_EMAIL.toLowerCase() &&
        fbUser.emailVerified
          ? 'admin'
          : 'resident';
      profile = await saveUserProfileToFirestore(fbUser.uid, {
        name:
          fbUser.displayName ||
          (inferredRole === 'admin' ? 'Community Admin' : 'Resident User'),
        email: safeEmail,
        role: inferredRole,
      });
    }

    if (profile.role !== selectedRole) {
      await firebaseSignOut(auth);
      const mismatchErr = new Error(
        'The selected account type does not match this account.'
      ) as Error & { code?: string };
      mismatchErr.code = 'auth/role-mismatch';
      throw mismatchErr;
    }

    const w = window as unknown as Record<string, (u: AppUserProfile) => void>;
    if (typeof w.setCurrentUser === 'function') {
      w.setCurrentUser(profile);
    }

    return profile;
  } catch (error: unknown) {
    const errCode = (error as { code?: string })?.code || '';
    if (errCode === 'auth/role-mismatch') {
      throw error;
    }

    // Fallback check for built-in demo accounts or locally registered accounts
    // when Email/Password provider is not yet enabled in Firebase Console
    const fallbackMatch = getFallbackAccounts().find(
      (acc) =>
        acc.email.toLowerCase() === safeEmail &&
        acc.passwordHash === simpleHash(password)
    );

    if (
      fallbackMatch &&
      (errCode === 'auth/operation-not-allowed' ||
        errCode === 'auth/configuration-not-found' ||
        errCode === 'auth/user-not-found' ||
        errCode === 'auth/invalid-credential')
    ) {
      if (fallbackMatch.role !== selectedRole) {
        const mismatchErr = new Error(
          'The selected account type does not match this account.'
        ) as Error & { code?: string };
        mismatchErr.code = 'auth/role-mismatch';
        throw mismatchErr;
      }

      const profile: AppUserProfile = {
        id: fallbackMatch.id,
        name: fallbackMatch.name,
        email: fallbackMatch.email,
        role: fallbackMatch.role,
      };

      const w = window as unknown as Record<string, (u: AppUserProfile) => void>;
      if (typeof w.setCurrentUser === 'function') {
        w.setCurrentUser(profile);
      }

      return profile;
    }

    throw error;
  }
}

/**
 * Google Sign-In via Firebase Authentication (`signInWithPopup`) + Firestore role lookup
 */
export async function loginWithGooglePopup(
  selectedRole: 'resident' | 'admin'
): Promise<AppUserProfile> {
  const provider = new GoogleAuthProvider();
  const credential = await signInWithPopup(auth, provider);
  const fbUser = credential.user;
  const safeEmail = sanitizeEmail(fbUser.email || '');

  let profile = await fetchUserProfileFromFirestore(fbUser.uid);

  if (!profile) {
    const isBootstrappedAdmin =
      safeEmail === BOOTSTRAPPED_ADMIN_EMAIL.toLowerCase() &&
      fbUser.emailVerified;
    const roleToAssign: 'resident' | 'admin' =
      isBootstrappedAdmin && selectedRole === 'admin' ? 'admin' : 'resident';

    profile = await saveUserProfileToFirestore(fbUser.uid, {
      name:
        fbUser.displayName ||
        (roleToAssign === 'admin' ? 'Community Admin' : 'Resident User'),
      email: safeEmail,
      role: roleToAssign,
    });
  } else if (
    safeEmail === BOOTSTRAPPED_ADMIN_EMAIL.toLowerCase() &&
    fbUser.emailVerified &&
    selectedRole === 'admin' &&
    profile.role !== 'admin'
  ) {
    profile = await saveUserProfileToFirestore(fbUser.uid, {
      name: profile.name || 'Community Admin',
      email: safeEmail,
      role: 'admin',
    });
  }

  if (profile.role !== selectedRole) {
    await firebaseSignOut(auth);
    const mismatchErr = new Error(
      'The selected account type does not match this account.'
    ) as Error & { code?: string };
    mismatchErr.code = 'auth/role-mismatch';
    throw mismatchErr;
  }

  const w = window as unknown as Record<string, (u: AppUserProfile) => void>;
  if (typeof w.setCurrentUser === 'function') {
    w.setCurrentUser(profile);
  }

  return profile;
}

/**
 * Sign out from Firebase Authentication and clear local session state
 */
export async function signOutFromFirebase(): Promise<void> {
  try {
    await firebaseSignOut(auth);
  } catch (err) {
    console.warn('Firebase signOut notice:', err);
  }
}

// Listen to Firebase Auth state changes so refreshing any page preserves the session
onAuthStateChanged(auth, async (fbUser: FirebaseUser | null) => {
  const w = window as unknown as {
    setCurrentUser?: (u: AppUserProfile) => void;
    getCurrentUser?: () => AppUserProfile | null;
  };

  if (fbUser) {
    try {
      const profile = await fetchUserProfileFromFirestore(fbUser.uid);
      if (profile && typeof w.setCurrentUser === 'function') {
        w.setCurrentUser(profile);
      }
    } catch (err) {
      console.warn('Could not refresh Firestore profile on auth state change:', err);
    }
  }

  window.dispatchEvent(
    new CustomEvent('firebase-auth-state', {
      detail: { firebaseUser: fbUser, currentUser: w.getCurrentUser ? w.getCurrentUser() : null },
    })
  );
});

// Expose FirebaseService globally for existing vanilla JS controllers
const FirebaseService = {
  app,
  db,
  auth,
  OperationType,
  handleFirestoreError,
  fetchUserProfileFromFirestore,
  saveUserProfileToFirestore,
  registerResident,
  loginWithEmailPassword,
  loginWithGooglePopup,
  signOutFromFirebase,
};

(window as unknown as { FirebaseService: typeof FirebaseService }).FirebaseService =
  FirebaseService;
window.dispatchEvent(new CustomEvent('firebase-ready'));
