import {
  browserLocalPersistence,
  browserSessionPersistence,
  onAuthStateChanged,
  setPersistence,
  signInWithEmailAndPassword,
  signOut,
} from 'firebase/auth';
import { collection, deleteDoc, doc, getDoc, getDocs, limit, query, serverTimestamp, setDoc, where } from 'firebase/firestore';
import { auth, db, isFirebaseConfigured } from '@/services/firebase/client';

function sanitizeRecord(record) {
  return Object.fromEntries(
    Object.entries(record).filter(([, value]) => value !== undefined),
  );
}

function deriveDisplayName(email) {
  if (!email) return 'Shop User';

  return email
    .split('@')[0]
    .split(/[._-]/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

export function observeAuth(callback) {
  if (!auth || !isFirebaseConfigured) {
    callback(null);
    return () => {};
  }

  return onAuthStateChanged(auth, callback);
}

export async function signInUser(email, password, remember = true) {
  if (!auth || !isFirebaseConfigured) {
    throw new Error('Firebase is not configured. Add your Vite Firebase environment variables first.');
  }

  await setPersistence(auth, remember ? browserLocalPersistence : browserSessionPersistence);
  const credential = await signInWithEmailAndPassword(auth, email, password);
  return credential.user;
}

export async function signOutUser() {
  if (!auth || !isFirebaseConfigured) return;
  await signOut(auth);
}

export async function ensureUserProfile(firebaseUser) {
  if (!firebaseUser || !db) return null;

  const directRef = doc(db, 'users', firebaseUser.uid);
  const directSnapshot = await getDoc(directRef);

  if (directSnapshot.exists()) {
    const currentData = directSnapshot.data();
    await setDoc(
      directRef,
      sanitizeRecord({
        lastLoginAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        email: firebaseUser.email || currentData.email || '',
        authUid: firebaseUser.uid,
        isAuthUser: true,
      }),
      { merge: true },
    );

    return {
      id: directSnapshot.id,
      ...currentData,
      email: firebaseUser.email || currentData.email || '',
      authUid: firebaseUser.uid,
    };
  }

  let existingProfile = null;

  if (firebaseUser.email) {
    const existingQuery = query(
      collection(db, 'users'),
      where('email', '==', firebaseUser.email),
      limit(1),
    );
    const existingSnapshot = await getDocs(existingQuery);

    if (!existingSnapshot.empty) {
      existingProfile = existingSnapshot.docs[0];
    }
  }

  const anyUsersSnapshot = await getDocs(query(collection(db, 'users'), limit(1)));
  const baseData = existingProfile?.data() || {};
  const isFirstUser = anyUsersSnapshot.empty;

  const nextProfile = sanitizeRecord({
    name: baseData.name || firebaseUser.displayName || deriveDisplayName(firebaseUser.email),
    email: firebaseUser.email || baseData.email || '',
    phone: baseData.phone || '',
    role: baseData.role || (isFirstUser ? 'Admin' : 'Staff'),
    status: baseData.status || 'Active',
    authUid: firebaseUser.uid,
    isAuthUser: true,
    createdAt: baseData.createdAt || serverTimestamp(),
    updatedAt: serverTimestamp(),
    lastLoginAt: serverTimestamp(),
  });

  await setDoc(directRef, nextProfile, { merge: true });

  if (existingProfile && existingProfile.id !== firebaseUser.uid) {
    await deleteDoc(existingProfile.ref);
  }

  return {
    id: firebaseUser.uid,
    ...baseData,
    ...nextProfile,
    email: firebaseUser.email || baseData.email || '',
  };
}
