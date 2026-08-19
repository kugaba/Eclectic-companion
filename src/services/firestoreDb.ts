import {
  collection,
  doc,
  setDoc,
  getDoc,
  deleteDoc,
  onSnapshot,
  serverTimestamp
} from 'firebase/firestore';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  onAuthStateChanged,
  User as FirebaseUser,
} from 'firebase/auth';
import { auth, db, googleAuthProvider } from './firebase';
import {
  User,
  UserRole,
  Project,
  POWStage,
  Task,
  Receipt,
  DailySiteLog,
  DefectDetectionRun,
  ProjectChannel,
  ProjectMessage,
  DocumentViewerAsset,
  MarketplaceProduct,
  PurchaseOrder,
  SidapAssessment,
  ProjectMember
} from '../types';

// ==========================================
// 1. Authentication Services
// ==========================================

export const registerUserWithFirebase = async (
  email: string,
  pass: string,
  profile: Partial<User>
): Promise<User> => {
  if (!auth || !db) {
    throw new Error('Firebase is not initialized. Using local offline profile.');
  }
  const cred = await createUserWithEmailAndPassword(auth, email, pass);
  const fbUser = cred.user;

  const newUser: User = {
    id: fbUser.uid,
    name: profile.name || fbUser.displayName || email.split('@')[0],
    email: fbUser.email || email,
    role: profile.role || 'ADMIN',
    avatar: profile.avatar || fbUser.photoURL || '',
    phone: profile.phone || '',
    companyId: profile.companyId || 'Eclectic Construction Group',
    companyName: profile.companyName || 'Eclectic Construction Group',
    trade: profile.trade,
    professionalTitle: profile.professionalTitle,
  };

  // Save to Firestore 'users' collection
  await setDoc(doc(db, 'users', fbUser.uid), {
    ...newUser,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  return newUser;
};

export const loginUserWithFirebase = async (email: string, pass: string): Promise<User> => {
  if (!auth || !db) {
    throw new Error('Firebase is not initialized. Using local offline profile.');
  }
  const cred = await signInWithEmailAndPassword(auth, email, pass);
  const fbUser = cred.user;

  const userDocRef = doc(db, 'users', fbUser.uid);
  const userDoc = await getDoc(userDocRef);

  if (userDoc.exists()) {
    return userDoc.data() as User;
  } else {
    // Construct default profile if not yet in database
    const defaultUser: User = {
      id: fbUser.uid,
      name: fbUser.displayName || email.split('@')[0],
      email: fbUser.email || email,
      role: 'ADMIN',
      avatar: fbUser.photoURL || '',
      companyId: 'Eclectic Construction Group',
    };
    await setDoc(userDocRef, {
      ...defaultUser,
      createdAt: serverTimestamp(),
    });
    return defaultUser;
  }
};

export const loginWithGoogle = async (role?: UserRole): Promise<User> => {
  if (!auth || !db) {
    throw new Error('Firebase is not initialized. Using local offline profile.');
  }
  const result = await signInWithPopup(auth, googleAuthProvider);
  const fbUser = result.user;

  const userDocRef = doc(db, 'users', fbUser.uid);
  const userDoc = await getDoc(userDocRef);

  if (userDoc.exists()) {
    return userDoc.data() as User;
  } else {
    const newUser: User = {
      id: fbUser.uid,
      name: fbUser.displayName || 'Google Construction User',
      email: fbUser.email || '',
      role: role || 'ADMIN',
      avatar: fbUser.photoURL || '',
      companyId: 'Eclectic Construction Group',
    };
    await setDoc(userDocRef, {
      ...newUser,
      createdAt: serverTimestamp(),
    });
    return newUser;
  }
};

export const logoutFirebaseUser = async () => {
  if (auth) {
    await signOut(auth);
  }
};

export const subscribeToAuthUser = (callback: (user: User | null) => void) => {
  if (!auth || !db) {
    return () => {};
  }
  return onAuthStateChanged(auth, async (fbUser: FirebaseUser | null) => {
    if (!fbUser) {
      callback(null);
      return;
    }
    try {
      const userDoc = await getDoc(doc(db, 'users', fbUser.uid));
      if (userDoc.exists()) {
        callback(userDoc.data() as User);
      } else {
        const fallback: User = {
          id: fbUser.uid,
          name: fbUser.displayName || fbUser.email?.split('@')[0] || 'User',
          email: fbUser.email || '',
          role: 'ADMIN',
          avatar: fbUser.photoURL || '',
          companyId: 'Eclectic Construction Group',
        };
        callback(fallback);
      }
    } catch {
      callback(null);
    }
  });
};

// ==========================================
// 2. Cloud Firestore Real-Time Subscriptions
// ==========================================

export const syncFirestoreDoc = async <T extends { id: string }>(
  collectionName: string,
  item: T
) => {
  if (!db) return;
  try {
    const docRef = doc(db, collectionName, item.id);
    await setDoc(docRef, { ...item, updatedAt: serverTimestamp() }, { merge: true });
  } catch (err) {
    console.warn(`Firestore sync error for ${collectionName}/${item.id}:`, err);
  }
};

export const deleteFirestoreDoc = async (collectionName: string, id: string) => {
  if (!db) return;
  try {
    await deleteDoc(doc(db, collectionName, id));
  } catch (err) {
    console.warn(`Firestore delete error for ${collectionName}/${id}:`, err);
  }
};

export const subscribeToCollection = <T extends { id: string }>(
  collectionName: string,
  callback: (items: T[]) => void,
  fallbackItems: T[] = []
) => {
  if (!db) {
    callback(fallbackItems);
    return () => {};
  }
  const colRef = collection(db, collectionName);
  return onSnapshot(
    colRef,
    (snapshot) => {
      if (snapshot.empty && fallbackItems.length > 0) {
        // Seed default template data if remote is empty
        callback(fallbackItems);
        return;
      }
      const data: T[] = [];
      snapshot.forEach((d) => {
        data.push(d.data() as T);
      });
      callback(data);
    },
    (error) => {
      console.warn(`Error subscribing to ${collectionName}:`, error);
      callback(fallbackItems);
    }
  );
};
