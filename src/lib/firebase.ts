import { initializeApp, getApp, getApps } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDocFromServer,
  getDocs,
  getFirestore,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  type Timestamp,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

// CRITICAL: Explicitly pass firestoreDatabaseId from config (never default)
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

export const GUESTBOOK_COLLECTION = 'guestbook';
export const ADMIN_EMAIL = 'abduoom3@gmail.com';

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

export async function testConnection(): Promise<void> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

if (typeof window !== 'undefined') {
  void testConnection();
}

export interface StoredGuestbookEntry {
  id: string;
  guestName: string;
  attendance: 'attending' | 'apologizing';
  companions: number;
  message: string;
  createdAtMs: number;
}

export interface NewGuestbookPayload {
  guestName: string;
  attendance: 'attending' | 'apologizing';
  companions: number;
  message: string;
}

function generateEntryId(): string {
  const rand =
    typeof crypto !== 'undefined' && 'randomUUID' in crypto
      ? crypto.randomUUID().replace(/-/g, '')
      : `${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
  return `g_${rand}`.slice(0, 64);
}

function extractCreatedAtMs(value: unknown): number {
  if (value && typeof value === 'object' && 'toMillis' in value) {
    return (value as Timestamp).toMillis();
  }
  if (typeof value === 'string') {
    const parsed = Date.parse(value);
    return Number.isFinite(parsed) ? parsed : Date.now();
  }
  return Date.now();
}

export async function fetchGuestbookEntries(maxItems: number = 80): Promise<StoredGuestbookEntry[]> {
  const capped = Math.min(Math.max(1, maxItems), 100);
  try {
    const q = query(
      collection(db, GUESTBOOK_COLLECTION),
      orderBy('createdAt', 'desc'),
      limit(capped)
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map((snap) => {
      const data = snap.data();
      return {
        id: snap.id,
        guestName: String(data.guestName ?? '').trim(),
        attendance: data.attendance === 'apologizing' ? 'apologizing' : 'attending',
        companions: typeof data.companions === 'number' ? data.companions : 0,
        message: String(data.message ?? '').trim(),
        createdAtMs: extractCreatedAtMs(data.createdAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, GUESTBOOK_COLLECTION);
  }
}

export async function createGuestbookEntry(
  payload: NewGuestbookPayload
): Promise<StoredGuestbookEntry> {
  const id = generateEntryId();
  const safeName = payload.guestName.trim().slice(0, 80);
  const safeAttendance = payload.attendance === 'apologizing' ? 'apologizing' : 'attending';
  const safeCompanions =
    safeAttendance === 'attending'
      ? Math.max(0, Math.min(10, Math.trunc(payload.companions)))
      : 0;
  const safeMessage = payload.message.trim().slice(0, 500);

  try {
    await setDoc(doc(db, GUESTBOOK_COLLECTION, id), {
      guestName: safeName,
      attendance: safeAttendance,
      companions: safeCompanions,
      message: safeMessage,
      createdAt: serverTimestamp(),
    });
    return {
      id,
      guestName: safeName,
      attendance: safeAttendance,
      companions: safeCompanions,
      message: safeMessage,
      createdAtMs: Date.now(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `${GUESTBOOK_COLLECTION}/${id}`);
  }
}

export async function removeGuestbookEntry(entryId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, GUESTBOOK_COLLECTION, entryId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `${GUESTBOOK_COLLECTION}/${entryId}`);
  }
}

export function subscribeAuth(callback: (user: User | null) => void): () => void {
  return onAuthStateChanged(auth, callback);
}

export async function signInOrganizer(): Promise<User> {
  const result = await signInWithPopup(auth, googleProvider);
  return result.user;
}

export async function signOutOrganizer(): Promise<void> {
  await signOut(auth);
}

export function isOrganizerUser(user: User | null): boolean {
  return Boolean(user && user.email === ADMIN_EMAIL && user.emailVerified);
}
