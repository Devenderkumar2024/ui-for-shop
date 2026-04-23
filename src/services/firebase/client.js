import { getApp, getApps, initializeApp } from 'firebase/app';
import { connectAuthEmulator, getAuth } from 'firebase/auth';
import { connectFirestoreEmulator, getFirestore } from 'firebase/firestore';
import { connectStorageEmulator, getStorage } from 'firebase/storage';
// console.log("DEV:", import.meta.env.DEV);
// console.log("USE EMULATOR ENV:", import.meta.env.VITE_USE_FIREBASE_EMULATORS);
// console.log("useEmulators:", useEmulators);

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

const missingConfigKeys = Object.entries(firebaseConfig)
  .filter(([, value]) => !value)
  .map(([key]) => key);

export const firebaseConfigError = missingConfigKeys.length
  ? `Missing Firebase environment variables: ${missingConfigKeys.join(', ')}`
  : null;

export const isFirebaseConfigured = !firebaseConfigError;

export const firebaseApp = isFirebaseConfigured
  ? getApps().length
    ? getApp()
    : initializeApp(firebaseConfig)
  : null;

//   console.log("CONFIG ERROR:", firebaseConfigError);
// console.log("APP:", firebaseApp);
// console.log("DB:", db);

// console.log("DB STATUS:", db);
// console.log("AUTH STATUS:", auth);


export const auth = firebaseApp ? getAuth(firebaseApp) : null;
export const db = firebaseApp ? getFirestore(firebaseApp) : null;
export const storage = firebaseApp ? getStorage(firebaseApp) : null;

const useEmulators =
  isFirebaseConfigured &&
  import.meta.env.DEV &&
  import.meta.env.VITE_USE_FIREBASE_EMULATORS === 'true';

if (useEmulators && !globalThis.__MSMS_FIREBASE_EMULATORS_CONNECTED__) {
  connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true });
  connectFirestoreEmulator(db, '127.0.0.1', 8080);
  connectStorageEmulator(storage, '127.0.0.1', 9199);
  globalThis.__MSMS_FIREBASE_EMULATORS_CONNECTED__ = true;
}
