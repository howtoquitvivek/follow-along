import { FirebaseAuthentication } from '@capacitor-firebase/authentication';
import {
  GoogleAuthProvider,
  createUserWithEmailAndPassword,
  linkWithCredential,
  onAuthStateChanged,
  reload,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithCredential,
  signInWithEmailAndPassword,
  signOut,
  type User,
} from 'firebase/auth';
import { getFirebaseAuth } from './firebaseClient';

const DRIVE_APPDATA_SCOPE = 'https://www.googleapis.com/auth/drive.appdata';
const DRIVE_TOKEN_STORAGE_KEY = 'follow_along.v1.drive_token';

let memoryDriveAccessToken: string | null = null;

export function getDriveAccessToken(): string | null {
  if (memoryDriveAccessToken) return memoryDriveAccessToken;
  try {
    return window.sessionStorage.getItem(DRIVE_TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

function setDriveAccessToken(token: string | null): void {
  memoryDriveAccessToken = token;
  try {
    if (token) {
      window.sessionStorage.setItem(DRIVE_TOKEN_STORAGE_KEY, token);
    } else {
      window.sessionStorage.removeItem(DRIVE_TOKEN_STORAGE_KEY);
    }
  } catch {
    // Ignore storage errors
  }
}

export function hasGoogleProviderLinked(user: User | null): boolean {
  if (!user) return false;
  return user.providerData.some((p) => p.providerId === 'google.com');
}

export function formatAuthError(err: unknown): string {
  const code =
    typeof err === 'object' && err !== null && 'code' in err
      ? String((err as { code: unknown }).code)
      : '';
  switch (code) {
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/user-not-found':
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
      return 'Incorrect email or password.';
    case 'auth/email-already-in-use':
      return 'An account with this email already exists.';
    case 'auth/weak-password':
      return 'Password should be at least 6 characters.';
    case 'auth/too-many-requests':
      return 'Too many attempts. Please try again in a moment.';
    case 'auth/network-request-failed':
      return 'Network error. Please check your internet connection.';
    case 'auth/credential-already-in-use':
      return 'This Google account is already linked to another account.';
    default:
      if (err instanceof Error && err.message) {
        return err.message;
      }
      return 'Authentication failed. Please try again.';
  }
}

export function subscribeAuthState(
  callback: (user: User | null) => void
): () => void {
  const auth = getFirebaseAuth();
  return onAuthStateChanged(auth, callback);
}

export async function signInWithEmail(
  email: string,
  password: string
): Promise<User> {
  const auth = getFirebaseAuth();
  const res = await signInWithEmailAndPassword(auth, email.trim(), password);
  return res.user;
}

export async function createAccountWithEmail(
  email: string,
  password: string
): Promise<User> {
  const auth = getFirebaseAuth();
  const res = await createUserWithEmailAndPassword(auth, email.trim(), password);
  await sendEmailVerification(res.user);
  return res.user;
}

export async function resendVerificationEmail(): Promise<void> {
  const auth = getFirebaseAuth();
  if (!auth.currentUser) {
    throw new Error('No signed-in user found.');
  }
  await sendEmailVerification(auth.currentUser);
}

export async function refreshCurrentUser(): Promise<User | null> {
  const auth = getFirebaseAuth();
  if (!auth.currentUser) return null;
  await reload(auth.currentUser);
  return auth.currentUser;
}

export async function sendPasswordReset(email: string): Promise<void> {
  const auth = getFirebaseAuth();
  await sendPasswordResetEmail(auth, email.trim());
}

export async function signInWithGoogleNative(): Promise<User> {
  const result = await FirebaseAuthentication.signInWithGoogle({
    scopes: [DRIVE_APPDATA_SCOPE],
  });
  const idToken = result.credential?.idToken;
  if (!idToken) {
    throw new Error('Google sign-in did not return an ID token.');
  }
  if (result.credential?.accessToken) {
    setDriveAccessToken(result.credential.accessToken);
  }
  const auth = getFirebaseAuth();
  const credential = GoogleAuthProvider.credential(idToken);
  const res = await signInWithCredential(auth, credential);
  return res.user;
}

export async function attachGoogleAccountForDrive(): Promise<{
  user: User;
  accessToken: string;
}> {
  const auth = getFirebaseAuth();
  const currentUser = auth.currentUser;
  if (!currentUser) {
    throw new Error('Please sign in first.');
  }
  const result = await FirebaseAuthentication.signInWithGoogle({
    scopes: [DRIVE_APPDATA_SCOPE],
  });
  const idToken = result.credential?.idToken;
  const accessToken = result.credential?.accessToken;
  if (!accessToken) {
    throw new Error('Google Drive permission was not granted.');
  }
  setDriveAccessToken(accessToken);

  if (idToken && !hasGoogleProviderLinked(currentUser)) {
    try {
      const credential = GoogleAuthProvider.credential(idToken);
      await linkWithCredential(currentUser, credential);
    } catch {
      // Even if this Google account is separate from the email account,
      // the Drive access token is still valid for Drive appDataFolder storage.
    }
  }

  return { user: currentUser, accessToken };
}

export async function ensureDriveAccessToken(): Promise<string | null> {
  const existing = getDriveAccessToken();
  if (existing) return existing;
  const result = await FirebaseAuthentication.signInWithGoogle({
    scopes: [DRIVE_APPDATA_SCOPE],
  });
  const token = result.credential?.accessToken ?? null;
  if (token) setDriveAccessToken(token);
  return token;
}

export async function signOutUser(): Promise<void> {
  setDriveAccessToken(null);
  try {
    await FirebaseAuthentication.signOut();
  } catch {
    // Ignore native sign-out errors if not signed in via native provider
  }
  const auth = getFirebaseAuth();
  await signOut(auth);
}
