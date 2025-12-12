
'use client';
import {
  Auth, 
  signInAnonymously,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  linkWithCredential,
  EmailAuthProvider,
  fetchSignInMethodsForEmail,
  updateProfile,
  signInWithPopup,
  GoogleAuthProvider,
} from 'firebase/auth';

/** Initiate anonymous sign-in (non-blocking). */
export function initiateAnonymousSignIn(authInstance: Auth): void {
  signInAnonymously(authInstance);
}

/** Initiate email/password sign-up (non-blocking). */
export async function initiateEmailSignUp(authInstance: Auth, email: string, password: string): Promise<void> {
  await createUserWithEmailAndPassword(authInstance, email, password);
}

/** Initiate email/password sign-in (non-blocking). */
export async function initiateEmailSignIn(authInstance: Auth, email: string, password: string): Promise<void> {
  await signInWithEmailAndPassword(authInstance, email, password);
}

/** Initiate Google Sign-In with a popup. */
export async function initiateGoogleSignIn(authInstance: Auth): Promise<void> {
    const provider = new GoogleAuthProvider();
    await signInWithPopup(authInstance, provider);
}

/**
 * Links an anonymous user to a permanent email account. If the email is already in
 * use, it throws a specific error to prompt the user to sign in.
 */
export async function linkAnonymousUserWithEmail(auth: Auth, email: string, name?: string): Promise<void> {
  if (!auth.currentUser) {
    throw new Error("No user is currently signed in to link.");
  }
  if (!auth.currentUser.isAnonymous) {
    // If the user already has a permanent account, we don't need to do anything.
    return;
  }
  
  const magicPassword = Math.random().toString(36).slice(-16);

  try {
    const signInMethods = await fetchSignInMethodsForEmail(auth, email);
    if (signInMethods.length > 0) {
      const identifiableError = new Error("This email is already in use by an existing account.");
      identifiableError.name = "ExistingUserError";
      throw identifiableError;
    }
    
    const credential = EmailAuthProvider.credential(email, magicPassword);
    await linkWithCredential(auth.currentUser, credential);
    
    // After linking, update the user's profile with their name
    if (name && auth.currentUser) {
      await updateProfile(auth.currentUser, { displayName: name });
    }
    
  } catch (error: any) {
    throw error;
  }
}

    
