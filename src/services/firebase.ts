import { initializeApp, getApps, getApp, FirebaseApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, Auth } from 'firebase/auth';
import { getFirestore, Firestore } from 'firebase/firestore';

export const firebaseConfig = {
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "automatic-keel-88gvj",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "1:376514950263:web:d3a6f0506d5def05b48272",
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "automatic-keel-88gvj.firebaseapp.com",
  firestoreDatabaseId: import.meta.env.VITE_FIREBASE_DATABASE_ID || "ai-studio-eclecticcompanio-9359f66d-e1ce-472a-bcef-21c47cb06b13",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "automatic-keel-88gvj.firebasestorage.app",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "376514950263",
  oAuthClientId: import.meta.env.VITE_FIREBASE_OAUTH_CLIENT_ID || "376514950263-f5vjv0dhvk8gpp5jmllh1jqanqqdpgsf.apps.googleusercontent.com",
};

// Initialize Firebase App singleton safely with fallback guard
let app: FirebaseApp | null = null;
try {
  if (getApps().length > 0) {
    app = getApp();
  } else if (firebaseConfig.apiKey && firebaseConfig.projectId) {
    app = initializeApp(firebaseConfig);
  }
} catch (e) {
  console.warn('Firebase initialization skipped or deferred:', e);
}

// Export Firebase Auth & Firestore handles
export const auth: Auth | null = app ? getAuth(app) : null;
export const googleAuthProvider = new GoogleAuthProvider();

export const db: Firestore | null = app
  ? (firebaseConfig.firestoreDatabaseId && firebaseConfig.firestoreDatabaseId !== '(default)'
      ? getFirestore(app, firebaseConfig.firestoreDatabaseId)
      : getFirestore(app))
  : null;

export default app;
