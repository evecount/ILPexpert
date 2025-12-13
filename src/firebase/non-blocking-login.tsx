
'use client';
import {
  Auth, 
  signInAnonymously,
  updateProfile,
  GoogleAuthProvider,
  signInWithPopup,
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

/** Initiates Google Sign-In popup flow. */
export async function initiateGoogleSignIn(authInstance: Auth) {
  const provider = new GoogleAuthProvider();
  try {
    await signInWithPopup(authInstance, provider);
  } catch (error) {
    console.error("Error during Google sign-in:", error);
    // Re-throw the error to be handled by the calling component
    throw error;
  }
}
