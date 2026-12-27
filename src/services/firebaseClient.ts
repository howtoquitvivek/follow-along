import { Capacitor } from '@capacitor/core';
import { getApp, getApps, initializeApp, type FirebaseApp } from 'firebase/app';
import { getAuth, type Auth } from 'firebase/auth';
import {
  getFirestore,
  initializeFirestore,
  persistentLocalCache,
  type Firestore,
} from 'firebase/firestore';

export const FIREBASE_CONFIG = {
  apiKey:
    import.meta.env.VITE_FIREBASE_API_KEY ??
    'AIzaSyDpGiAAOkBcf4FweddYtiubCVvNdG3VIMQ',
  authDomain:
    import.meta.env.VITE_FIREBASE_AUTH_DOMAIN ??
    'how-to-follow-along.firebaseapp.com',
  projectId:
    import.meta.env.VITE_FIREBASE_PROJECT_ID ?? 'how-to-follow-along',
  storageBucket:
    import.meta.env.VITE_FIREBASE_STORAGE_BUCKET ??
    'how-to-follow-along.firebasestorage.app',
  messagingSenderId:
    import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID ?? '684702896793',
  appId:
    import.meta.env.VITE_FIREBASE_APP_ID ??
    '1:684702896793:web:31b3dfff84b0126b861e08',
};

export function isNativeAndroid(): boolean {
  return Capacitor.isNativePlatform();
}

let cachedApp: FirebaseApp | null = null;
let cachedAuth: Auth | null = null;
let cachedDb: Firestore | null = null;

export function getFirebaseApp(): FirebaseApp {
  if (!cachedApp) {
    cachedApp = getApps().length > 0 ? getApp() : initializeApp(FIREBASE_CONFIG);
  }
  return cachedApp;
}

export function getFirebaseAuth(): Auth {
  if (!cachedAuth) {
    cachedAuth = getAuth(getFirebaseApp());
  }
  return cachedAuth;
}

export function getFirebaseDb(): Firestore {
  if (!cachedDb) {
    try {
      cachedDb = initializeFirestore(getFirebaseApp(), {
        localCache: persistentLocalCache(),
      });
    } catch {
      cachedDb = getFirestore(getFirebaseApp());
    }
  }
  return cachedDb;
}
