
'use client';
import {
  Auth, 
  signInAnonymously,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  updateProfile,
} from 'firebase/auth';

/** Initiate anonymous sign-in (non-blocking). */
export function initiateAnonymousSignIn(authInstance: Auth): void {
  signInAnonymously(authInstance).catch((error) => {
    // Provide a more descriptive error message if anonymous sign-in is disabled.
    if (error.code === 'auth/operation-not-allowed') {
      console.error(
        'Firebase sign-in error: Anonymous sign-in is not enabled for this project. Please enable it in the Firebase console -> Authentication -> Sign-in method.'
      );
    } else {
      console.error('Firebase anonymous sign-in error:', error);
    }
  });
}


/** Initiate email/password sign-up (non-blocking). */
export async function initiateEmailSignUp(authInstance: Auth, email: string, password: string): Promise<void> {
  await createUserWithEmailAndPassword(authInstance, email, password);
}

/** Initiate email/password sign-in (non-blocking). */
export async function initiateEmailSignIn(authInstance: Auth, email: string, password: string): Promise<void> {
  await signInWithEmailAndPassword(authInstance, email, password);
}
