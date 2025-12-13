
"use client";

import { useEffect, useState } from 'react';
import { useAuth, initiateGoogleSignIn, handleGoogleRedirectResult } from '@/firebase';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { LoaderCircle, LogIn } from 'lucide-react';
import Header from '@/components/layout/Header';
import { useToast } from '@/hooks/use-toast';
import { User } from 'firebase/auth';

// Simple SVG for Google Icon
const GoogleIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width="24px" height="24px" {...props}>
        <path fill="#FFC107" d="M43.611,20.083H42V20H24v8h11.303c-1.649,4.657-6.08,8-11.303,8c-6.627,0-12-5.373-12-12s5.373-12,12-12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C12.955,4,4,12.955,4,24s8.955,20,20,20s20-8.955,20-20C44,22.659,43.862,21.35,43.611,20.083z" />
        <path fill="#FF3D00" d="M6.306,14.691l6.571,4.819C14.655,15.108,18.961,12,24,12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C16.318,4,9.656,8.337,6.306,14.691z" />
        <path fill="#4CAF50" d="M24,44c5.166,0,9.86-1.977,13.409-5.192l-6.19-5.238C29.211,35.091,26.715,36,24,36c-5.202,0-9.619-3.317-11.283-7.946l-6.522,5.025C9.505,39.556,16.227,44,24,44z" />
        <path fill="#1976D2" d="M43.611,20.083H42V20H24v8h11.303c-0.792,2.237-2.231,4.166-4.087,5.574l6.19,5.238C42.022,35.242,44,30.038,44,24C44,22.659,43.862,21.35,43.611,20.083z" />
    </svg>
);


export default function LoginPage() {
    const auth = useAuth();
    const router = useRouter();
    const { toast } = useToast();
    const [isLoading, setIsLoading] = useState(true);
    const [user, setUser] = useState<User | null>(null);

    // Handle the redirect result when the component mounts
    useEffect(() => {
        const checkRedirect = async () => {
            try {
                const result = await handleGoogleRedirectResult(auth);
                if (result?.user) {
                    toast({
                        title: "Sign-In Successful",
                        description: `Welcome, ${result.user.displayName}!`,
                    });
                    router.push('/'); // Redirect to home on successful login
                }
            } catch (error) {
                console.error("Login page redirect error:", error);
                toast({
                    variant: "destructive",
                    title: "Sign-In Failed",
                    description: "Could not complete sign-in. Please try again.",
                });
            } finally {
                // Check current user status after attempting to handle redirect
                const currentUser = auth.currentUser;
                setUser(currentUser);
                setIsLoading(false);
            }
        };

        checkRedirect();
    }, [auth, router, toast]);

    const handleSignIn = async () => {
        setIsLoading(true);
        try {
            await initiateGoogleSignIn(auth);
            // The page will redirect, and the useEffect will handle the result on return.
        } catch (error) {
            console.error("Sign-in initiation failed:", error);
            toast({
                variant: "destructive",
                title: "Sign-In Error",
                description: "Could not start the sign-in process.",
            });
            setIsLoading(false);
        }
    };

    if (isLoading && !user) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <LoaderCircle className="w-16 h-16 animate-spin text-primary" />
            </div>
        );
    }
    
    // If user is already logged in, redirect them away
    if (user) {
        router.push('/');
        return null;
    }

    return (
        <>
            <Header />
            <main className="container mx-auto px-4 flex items-center justify-center flex-grow py-16">
                <Card className="w-full max-w-md mx-auto bg-card/70 p-4 md:p-8 rounded-2xl shadow-xl border">
                    <CardHeader className="text-center">
                        <CardTitle className="font-headline text-4xl">Admin Sign-In</CardTitle>
                        <CardDescription className="text-lg">
                            Please sign in to continue.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Button
                            onClick={handleSignIn}
                            className="w-full text-lg py-7"
                            size="lg"
                            disabled={isLoading}
                        >
                            {isLoading ? (
                                <LoaderCircle className="animate-spin" />
                            ) : (
                                <>
                                    <GoogleIcon className="mr-3" />
                                    Sign in with Google
                                </>
                            )}
                        </Button>
                    </CardContent>
                </Card>
            </main>
        </>
    );
}
