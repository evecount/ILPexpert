
'use client';
import {
  Auth, // Import Auth type for type hinting
  signInAnonymously,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  linkWithCredential,
  EmailAuthProvider,
  fetchSignInMethodsForEmail,
  // Assume getAuth and app are initialized elsewhere
} from 'firebase/auth';

/** Initiate anonymous sign-in (non-blocking). */
export function initiateAnonymousSignIn(authInstance: Auth): void {
  // CRITICAL: Call signInAnonymously directly. Do NOT use 'await signInAnonymously(...)'.
  signInAnonymously(authInstance);
  // Code continues immediately. Auth state change is handled by onAuthStateChanged listener.
}

/** Initiate email/password sign-up (non-blocking). */
export async function initiateEmailSignUp(authInstance: Auth, email: string, password: string): Promise<void> {
  // Here we await because the calling component needs to handle loading state and errors.
  await createUserWithEmailAndPassword(authInstance, email, password);
}

/** Initiate email/password sign-in (non-blocking). */
export async function initiateEmailSignIn(authInstance: Auth, email: string, password: string): Promise<void> {
  // Here we await because the calling component needs to handle loading state and errors.
  await signInWithEmailAndPassword(authInstance, email, password);
}

/**
 * Links an anonymous user to a permanent email account. If the email is already in
 * use, it throws a specific error to prompt the user to sign in.
 */
export async function linkAnonymousUserWithEmail(auth: Auth, email: string): Promise<void> {
  if (!auth.currentUser) {
    throw new Error("No user is currently signed in to link.");
  }
  if (!auth.currentUser.isAnonymous) {
    // If the user already has a permanent account, we don't need to do anything.
    return;
  }
  
  // Generate a random, secure password. The user will never use this.
  const magicPassword = Math.random().toString(36).slice(-16);

  try {
    // Check if the email is already linked to an account
    const signInMethods = await fetchSignInMethodsForEmail(auth, email);
    if (signInMethods.length > 0) {
      const identifiableError = new Error("This email is already in use by an existing account.");
      identifiableError.name = "ExistingUserError";
      throw identifiableError;
    }
    
    // If email doesn't exist, create a new credential and link it.
    const credential = EmailAuthProvider.credential(email, magicPassword);
    await linkWithCredential(auth.currentUser, credential);
    
  } catch (error: any) {
    // Re-throw our custom error or any other errors from Firebase.
    throw error;
  }
}
