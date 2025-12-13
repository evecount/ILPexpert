"use client";
import {
  Auth, 
  signInAnonymously,
  GoogleAuthProvider,
  signInWithPopup,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  type UserCredential,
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
export async function initiateGoogleSignIn(authInstance: Auth): Promise<UserCredential> {
  const provider = new GoogleAuthProvider();
  try {
    const result = await signInWithPopup(authInstance, provider);
    return result;
  } catch (error) {
    console.error("Error during Google sign-in popup:", error);
    // Re-throw the error to be handled by the calling component
    throw error;
  }
}

/**
 * Creates a new user with email and password.
 * @param authInstance The Firebase Auth instance.
 * @param email The user's email.
 * @param password The user's password.
 * @returns A promise that resolves with the UserCredential.
 */
export async function initiateEmailSignUp(authInstance: Auth, email: string, password: string): Promise<UserCredential> {
    try {
        const userCredential = await createUserWithEmailAndPassword(authInstance, email, password);
        return userCredential;
    } catch (error) {
        console.error("Error during Email/Password sign-up:", error);
        throw error;
    }
}

/**
 * Signs in a user with email and password.
 * @param authInstance The Firebase Auth instance.
 * @param email The user's email.
 * @param password The user's password.
 * @returns A promise that resolves with the UserCredential.
 */
export async function initiateEmailSignIn(authInstance: Auth, email: string, password: string): Promise<UserCredential> {
    try {
        const userCredential = await signInWithEmailAndPassword(authInstance, email, password);
        return userCredential;
    } catch (error) {
        console.error("Error during Email/Password sign-in:", error);
        throw error;
    }
}

    