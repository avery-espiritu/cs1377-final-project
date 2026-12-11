import { initializeApp } from 'firebase/app';
import { getAuth, signInAnonymously } from 'firebase/auth';
import { initializeFirestore, memoryLocalCache, setLogLevel } from 'firebase/firestore';

const app = initializeApp({
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
});

export const auth = getAuth(app);
export const db = initializeFirestore(app, {
  localCache: memoryLocalCache(),
  // Plain HTTP long polling instead of the streaming channel, which Safari sometimes stalls without erroring.
  experimentalForceLongPolling: true,
});
// Dev only: prints Firestore transport details to the console (localhost).
if (import.meta.env.DEV) setLogLevel('debug');
/** Resolves once the anonymous user exists. Skipped in Vitest so unit tests never hit the network. */
export const ready =
  import.meta.env.MODE === 'test'
    ? Promise.resolve({ user: { uid: 'vitest' } } as Awaited<ReturnType<typeof signInAnonymously>>)
    : signInAnonymously(auth)