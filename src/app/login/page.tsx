
"use client";

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useUser } from '@/firebase';
import { initiateGoogleSignIn, handleGoogleRedirectResult } from '@/firebase/non-blocking-login';
import { useAuth } from '@/firebase/provider';
import Header from '@/components/layout/Header';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { LoaderCircle } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

const GoogleIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg role="img" viewBox="0 0 24 24" {...props}>
    <path
      fill="currentColor"
      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
    />
    <path
      fill="currentColor"
      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
    />
    <path
      fill="currentColor"
      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
    />
    <path
      fill="currentColor"
      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
    />
  </svg>
);


export default function LoginPage() {
  const router = useRouter();
  const { user, isUserLoading } = useUser();
  const auth = useAuth();
  const [error, setError] = useState<string | null>(null);
  const [isProcessingRedirect, setIsProcessingRedirect] = useState(true);

  useEffect(() => {
    // If user is loaded and logged in, redirect to dashboard
    if (!isUserLoading && user) {
      router.push('/dashboard');
    }
  }, [user, isUserLoading, router]);

  // Handle the redirect result from Google
  useEffect(() => {
    if (auth && !user) {
      handleGoogleRedirectResult(auth)
        .then((result) => {
          // If result is not null, onAuthStateChanged will handle the user and redirect.
          // If result is null, it means the page loaded without a sign-in attempt.
          setIsProcessingRedirect(false);
        })
        .catch((e: any) => {
          if (e.code !== 'auth/unauthorized-domain') {
             setError("An unexpected error occurred during sign-in. Please try again.");
          }
          console.error("Google Sign-In Redirect Error:", e);
          setIsProcessingRedirect(false);
        });
    } else {
        setIsProcessingRedirect(false);
    }
  }, [auth, user]);

  const handleGoogleSignIn = async () => {
    setError(null);
    if (!auth) return;
    try {
      await initiateGoogleSignIn(auth);
      // The page will redirect, no further action needed here.
    } catch (e: any) {
      setError("An unexpected error occurred initiating sign-in. Please check the console for details.");
      console.error("Google Sign-In Error:", e);
    }
  };

  if (isUserLoading || user || isProcessingRedirect) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen">
        <LoaderCircle className="w-16 h-16 animate-spin text-primary" />
        <p className="mt-4 text-muted-foreground">{user ? 'Redirecting to your dashboard...' : 'Checking authentication...'}</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <main className="flex-grow flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <CardTitle className="font-headline text-4xl">Welcome</CardTitle>
            <CardDescription className="text-lg">Sign in to access your dashboard and reading history.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {error && (
              <Alert variant="destructive">
                <AlertTitle>Sign-In Failed</AlertTitle>
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}
            <Button
              variant="outline"
              className="w-full text-lg py-7 border-2"
              onClick={handleGoogleSignIn}
              disabled={isUserLoading || isProcessingRedirect}
            >
              {(isUserLoading || isProcessingRedirect) ? (
                <LoaderCircle className="animate-spin" />
              ) : (
                <>
                  <GoogleIcon className="mr-3 h-6 w-6" />
                  Sign In with Google
                </>
              )}
            </Button>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
