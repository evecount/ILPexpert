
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

/** Initiate Google sign-in (non-blocking). */
export async function initiateGoogleSignIn(authInstance: Auth): Promise<void> {
  const provider = new GoogleAuthProvider();
  await signInWithPopup(authInstance, provider);
}

/**
 * Links an anonymous user to a permanent email account. If the email is already in
 * use, it throws a specific error to prompt the user to sign in.
 */
export async function linkAnonymousUserWithEmail(auth: Auth, email: string, name?: string): Promise<void> {
  const currentUser = auth.currentUser;
  if (!currentUser) {
    throw new Error("No user is currently signed in to link.");
  }
  
  // If the user is already permanent, just update their profile if a name is provided.
  if (!currentUser.isAnonymous) {
    if (name && name !== currentUser.displayName) {
      await updateProfile(currentUser, { displayName: name });
    }
    return;
  }

  try {
    const signInMethods = await fetchSignInMethodsForEmail(auth, email);
    if (signInMethods.length > 0) {
      // This email is already in use. Throw a specific error to prompt the user to sign in.
      const identifiableError = new Error("This email is already in use by an existing account.");
      identifiableError.name = "ExistingUserError";
      throw identifiableError;
    }
    
    // The email is not in use. Since we don't have a password from the user at this stage,
    // we cannot directly link. The UI flow now directs the user to the signup form.
    // The most robust action is to throw an error that signals the UI to ask for a password.
    // However, our current UI flow handles this by navigating to the signup page.
    // For this specific 'save report' flow, if the user provides a *new* email,
    // we should create a password for them. But since we don't collect a password on the report page,
    // we rely on the `ExistingUserError` to force a manual sign-in/sign-up action.
    // This function's main job is therefore the "check" and the error throw.
    
    // If a password *were* collected, you could create the credential and link it:
    // const credential = EmailAuthProvider.credential(email, password);
    // const userCredential = await linkWithCredential(currentUser, credential);
    // if (name) {
    //   await updateProfile(userCredential.user, { displayName: name });
    // }

  } catch (error: any) {
    // Re-throw the original error to be handled by the caller.
    throw error;
  }
}

    

    