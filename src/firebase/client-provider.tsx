
'use client';

import React, { useMemo, type ReactNode } from 'react';
import { FirebaseProvider } from '@/firebase/provider';
import { initializeFirebase } from '@/firebase';
import { getAnalytics, isSupported } from 'firebase/analytics';
import type { Analytics } from 'firebase/analytics';

interface FirebaseClientProviderProps {
  children: ReactNode;
}

export function FirebaseClientProvider({ children }: FirebaseClientProviderProps) {
  const firebaseServices = useMemo(() => {
    // Initialize Firebase on the client side, once per component mount.
    const services = initializeFirebase();
    
    // Conditionally initialize Analytics only on the client side
    // and if the browser supports it.
    let analytics: Analytics | null = null;
    isSupported().then(supported => {
        if (supported) {
            analytics = getAnalytics(services.firebaseApp);
        }
    });

    return { ...services, analytics };
  }, []); // Empty dependency array ensures this runs only once on mount

  return (
    <FirebaseProvider
      firebaseApp={firebaseServices.firebaseApp}
      auth={firebaseServices.auth}
      firestore={firebaseServices.firestore}
      analytics={firebaseServices.analytics}
    >
      {children}
    </FirebaseProvider>
  );
}
