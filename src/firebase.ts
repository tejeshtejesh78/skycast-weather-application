// src/firebase.ts
// Firebase configuration and initialization for SkyCast
// All config values are loaded from Vite environment variables

import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
// If you add Firestore or Storage, import here

// Firebase config sourced from environment variables for security
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID
};

// Initialize Firebase app
const app = initializeApp(firebaseConfig);

// Set up Auth and Google provider
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

// You can export Firestore/Storage here if used
export const db = getFirestore(app);

// Export app for use in other modules
export { app };

export default app;
