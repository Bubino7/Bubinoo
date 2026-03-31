import { initializeApp, getApps, getApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';
import { getAnalytics, isSupported } from 'firebase/analytics';
import { env, validateEnv } from './env';

// 1. Validate environment variables before initialization
validateEnv();

// 2. Initialize Firebase app
// Using getApps().length to prevent multiple initializations in dev environments (like React Strict Mode or Next.js HMR)
const app = getApps().length === 0 ? initializeApp(env.firebase) : getApp();

// 3. Export Firebase services
export const db = getFirestore(app);
export const auth = getAuth(app);

// 4. Initialize Analytics conditionally
// Analytics works only in browser environment and if supported by the browser
export let analytics: ReturnType<typeof getAnalytics> | null = null;
isSupported().then((supported: boolean) => {
  if (supported && typeof window !== 'undefined' && env.firebase.measurementId) {
    analytics = getAnalytics(app);
  }
});

export default app;
