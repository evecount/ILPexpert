'use client';
import {
  Auth, // Import Auth type for type hinting
  signInAnonymously,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  linkWithCredential,
  EmailAuthProvider,
  // Assume getAuth and app are initialized elsewhere
} from 'firebase/auth';

/** Initiate anonymous sign-in (non-blocking). */
export function initiateAnonymousSignIn(authInstance: Auth): void {
  // CRITICAL: Call signInAnonymously directly. Do NOT use 'await signInAnonymously(...)'.
  signInAnonymously(authInstance);
  // Code continues immediately. Auth state change is handled by onAuthStateChanged listener.
}

/** Initiate email/password sign-up (non-blocking). */
export function initiateEmailSignUp(authInstance: Auth, email: string, password: string): void {
  // CRITICAL: Call createUserWithEmailAndPassword directly. Do NOT use 'await createUserWithEmailAndPassword(...)'.
  createUserWithEmailAndPassword(authInstance, email, password);
  // Code continues immediately. Auth state change is handled by onAuthStateChanged listener.
}

/** Initiate email/password sign-in (non-blocking). */
export function initiateEmailSignIn(authInstance: Auth, email: string, password: string): void {
  // CRITICAL: Call signInWithEmailAndPassword directly. Do NOT use 'await signInWithEmailAndPassword(...)'.
  signInWithEmailAndPassword(authInstance, email, password);
  // Code continues immediately. Auth state change is handled by onAuthStateChanged listener.
}

/**
 * Creates a "magic" password and links an anonymous user to a permanent
 * email account.
 */
export async function linkAnonymousUserWithEmail(auth: Auth, email: string): Promise<void> {
  if (!auth.currentUser) {
    throw new Error("No user is currently signed in to link.");
  }
  if (!auth.currentUser.isAnonymous) {
    // If the user already has a permanent account, we don't need to do anything.
    // This can happen if they refresh the page after submitting.
    return;
  }
  
  // Generate a random, secure password for the new account.
  // The user will never see or use this password.
  const magicPassword = Math.random().toString(36).slice(-16);

  const credential = EmailAuthProvider.credential(email, magicPassword);

  try {
    await linkWithCredential(auth.currentUser, credential);
    // The user is now a permanent user.
  } catch (error: any) {
    if (error.code === 'auth/email-already-in-use') {
      // This is a common case. The user already has an account.
      // We can try to sign them in.
      try {
        await signInWithEmailAndPassword(auth, email, magicPassword);
      } catch (signInError) {
        // If sign-in fails, it might be because the password is wrong
        // (i.e., they created an account with a different password).
        // A more sophisticated flow would handle this, e.g., by asking
        // the user to sign in manually. For now, we re-throw the original error.
        throw new Error(`The email address ${email} is already in use by another account.`);
      }
    } else {
      // Re-throw other errors (e.g., 'auth/invalid-email').
      throw error;
    }
  }
}

    