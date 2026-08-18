import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

export const firebaseConfig = {
  projectId: "automatic-keel-88gvj",
  appId: "1:376514950263:web:d3a6f0506d5def05b48272",
  apiKey: "AIzaSyBZi7DOiIhJPo2FelpfCQN5EqSrNFXsxuM",
  authDomain: "automatic-keel-88gvj.firebaseapp.com",
  firestoreDatabaseId: "ai-studio-eclecticcompanio-9359f66d-e1ce-472a-bcef-21c47cb06b13",
  storageBucket: "automatic-keel-88gvj.firebasestorage.app",
  messagingSenderId: "376514950263",
  oAuthClientId: "376514950263-f5vjv0dhvk8gpp5jmllh1jqanqqdpgsf.apps.googleusercontent.com",
};

// Initialize Firebase App singleton safely
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();

// Export Firebase Auth
export const auth = getAuth(app);
export const googleAuthProvider = new GoogleAuthProvider();

// Initialize Cloud Firestore with databaseId
export const db = firebaseConfig.firestoreDatabaseId && firebaseConfig.firestoreDatabaseId !== '(default)'
  ? getFirestore(app, firebaseConfig.firestoreDatabaseId)
  : getFirestore(app);

export default app;
