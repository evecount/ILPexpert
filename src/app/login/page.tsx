"use client";

import { useEffect, useState } from 'react';
import { useAuth, initiateGoogleSignIn, initiateEmailSignUp, initiateEmailSignIn } from '@/firebase';
import { useRouter } from 'next/navigation';
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { LoaderCircle } from 'lucide-react';
import Header from '@/components/layout/Header';
import { useToast } from '@/hooks/use-toast';
import { User } from 'firebase/auth';

const signUpSchema = z.object({
  email: z.string().email({ message: "Invalid email address." }),
  password: z.string().min(8, { message: "Password must be at least 8 characters." }),
  confirmPassword: z.string()
}).refine(data => data.password === data.confirmPassword, {
  message: "Passwords don't match.",
  path: ["confirmPassword"],
});

const signInSchema = z.object({
  email: z.string().email({ message: "Invalid email address." }),
  password: z.string().min(1, { message: "Password is required." }),
});


// Simple SVG for Google Icon
const GoogleIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width="24px" height="24px" {...props}>
        <path fill="#FFC107" d="M43.611,20.083H42V20H24v8h11.303c-1.649,4.657-6.08,8-11.303,8c-6.627,0-12-5.373-12-12s5.373-12,12-12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C12.955,4,4,12.955,4,24s8.955,20,20,20s20-8.955,20-20C44,22.659,43.862,21.35,43.611,20.083z" />
        <path fill="#FF3D00" d="M6.306,14.691l6.571,4.819C14.655,15.108,18.961,12,24,12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C16.318,4,9.656,8.337,6.306,14.691z" />
        <path fill="#4CAF50" d="M24,44c5.166,0,9.86-1.977,13.409-5.192l-6.19-5.238C29.211,35.091,26.715,36,24,36c-5.202,0-9.619-3.317-11.283-7.946l-6.522,5.025C9.505,39.556,16.227,44,24,44z" />
{/*
* Copyright 2024 Google LLC
*
* Licensed under the Apache License, Version 2.0 (the "License");
* you may not use this file except in compliance with the License.
* You may obtain a copy of the License at
*
*     http://www.apache.org/licenses/LICENSE-2.0
*
* Unless required by applicable law or agreed to in writing, software
* distributed under the License is distributed on an "AS IS" BASIS,
* WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
* See the License for the specific language governing permissions and
* limitations under the License.
*/}
        <path fill="#1976D2" d="M43.611,20.083H42V20H24v8h11.303c-0.792,2.237-2.231,4.166-4.087,5.574l6.19,5.238C42.022,35.242,44,30.038,44,24C44,22.659,43.862,21.35,43.611,20.083z" />
    </svg>
);


export default function LoginPage() {
    const auth = useAuth();
    const router = useRouter();
    const { toast } = useToast();
    const [isLoading, setIsLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [user, setUser] = useState<User | null>(null);

    const signInForm = useForm<z.infer<typeof signInSchema>>({
        resolver: zodResolver(signInSchema),
        defaultValues: { email: "", password: "" },
    });

    const signUpForm = useForm<z.infer<typeof signUpSchema>>({
        resolver: zodResolver(signUpSchema),
        defaultValues: { email: "", password: "", confirmPassword: "" },
    });

    useEffect(() => {
        const checkUser = async () => {
            setIsLoading(true);
            try {
                // If no redirect, check for currently signed-in user
                const currentUser = auth.currentUser;
                setUser(currentUser);

                // If logged in, redirect away
                if (currentUser) {
                    router.push('/');
                }
            } catch (error: any) {
                console.error("Auth check error:", error);
                toast({
                    variant: "destructive",
                    title: "Authentication Error",
                    description: error.message || "An unknown error occurred.",
                });
            } finally {
                setIsLoading(false);
            }
        };
        checkUser();
    }, [auth, router, toast]);


    const handleGoogleSignIn = async () => {
        setIsLoading(true);
        try {
            const result = await initiateGoogleSignIn(auth);
            if (result?.user) {
                toast({
                    title: "Sign-In Successful",
                    description: `Welcome, ${result.user.displayName}!`,
                });
                router.push('/');
            }
        } catch (error: any) {
            console.error("Sign-in failed:", error);
            // Don't toast for user-closed popups
            if (error.code !== 'auth/popup-closed-by-user') {
                toast({
                    variant: "destructive",
                    title: "Sign-In Error",
                    description: "Could not complete the Google sign-in process.",
                });
            }
        } finally {
            setIsLoading(false);
        }
    };

    const handleEmailSignIn = async (values: z.infer<typeof signInSchema>) => {
        setIsSubmitting(true);
        try {
            const userCredential = await initiateEmailSignIn(auth, values.email, values.password);
            toast({
                title: "Sign-In Successful",
                description: `Welcome back!`,
            });
            router.push('/');
        } catch (error: any) {
            toast({
                variant: "destructive",
                title: "Sign-In Failed",
                description: error.message,
            });
        } finally {
            setIsSubmitting(false);
        }
    }

    const handleEmailSignUp = async (values: z.infer<typeof signUpSchema>) => {
        setIsSubmitting(true);
        try {
            const userCredential = await initiateEmailSignUp(auth, values.email, values.password);
            toast({
                title: "Account Created",
                description: `Welcome, ${userCredential.user.email}! You are now signed in.`,
            });
            router.push('/');
        } catch (error: any) {
            toast({
                variant: "destructive",
                title: "Sign-Up Failed",
                description: error.message,
            });
        } finally {
            setIsSubmitting(false);
        }
    }


    if (isLoading || user) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <LoaderCircle className="w-16 h-16 animate-spin text-primary" />
            </div>
        );
    }
    
    return (
        <>
            <Header />
            <main className="container mx-auto px-4 flex items-center justify-center flex-grow py-16">
                <Card className="w-full max-w-md mx-auto bg-card/70 p-4 md:p-8 rounded-2xl shadow-xl border">
                    <CardHeader className="text-center">
                        <CardTitle className="font-headline text-4xl">Admin Access</CardTitle>
                        <CardDescription className="text-lg">
                            Sign in to manage your application.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Tabs defaultValue="signin">
                            <TabsList className="grid w-full grid-cols-2">
                                <TabsTrigger value="signin">Sign In</TabsTrigger>
                                <TabsTrigger value="signup">Create Account</TabsTrigger>
                            </TabsList>
                            <TabsContent value="signin">
                                 <Form {...signInForm}>
                                    <form onSubmit={signInForm.handleSubmit(handleEmailSignIn)} className="space-y-6 pt-6">
                                        <FormField control={signInForm.control} name="email" render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Email</FormLabel>
                                                <FormControl><Input placeholder="you@example.com" {...field} /></FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )} />
                                         <FormField control={signInForm.control} name="password" render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Password</FormLabel>
                                                <FormControl><Input type="password" {...field} /></FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )} />
                                        <Button type="submit" className="w-full" disabled={isSubmitting}>
                                            {isSubmitting ? <LoaderCircle className="animate-spin" /> : "Sign In"}
                                        </Button>
                                    </form>
                                 </Form>
                            </TabsContent>
                            <TabsContent value="signup">
                                <Form {...signUpForm}>
                                    <form onSubmit={signUpForm.handleSubmit(handleEmailSignUp)} className="space-y-6 pt-6">
                                        <FormField control={signUpForm.control} name="email" render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Email</FormLabel>
                                                <FormControl><Input placeholder="you@example.com" {...field} /></FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )} />
                                         <FormField control={signUpForm.control} name="password" render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Password</FormLabel>
                                                <FormControl><Input type="password" {...field} /></FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )} />
                                        <FormField control={signUpForm.control} name="confirmPassword" render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Confirm Password</FormLabel>
                                                <FormControl><Input type="password" {...field} /></FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )} />
                                        <Button type="submit" className="w-full" disabled={isSubmitting}>
                                            {isSubmitting ? <LoaderCircle className="animate-spin" /> : "Create Account"}
                                        </Button>
                                    </form>
                                 </Form>
                            </TabsContent>
                        </Tabs>
                        
                        <div className="relative my-6">
                          <div className="absolute inset-0 flex items-center">
                            <span className="w-full border-t" />
                          </div>
                          <div className="relative flex justify-center text-xs uppercase">
                            <span className="bg-card px-2 text-muted-foreground">
                              Or continue with
                            </span>
                          </div>
                        </div>

                        <Button
                            onClick={handleGoogleSignIn}
                            className="w-full"
                            variant="outline"
                            disabled={isLoading}
                        >
                            {isLoading ? (
                                <LoaderCircle className="animate-spin" />
                            ) : (
                                <>
                                    <GoogleIcon className="mr-3" />
                                    Google
                                </>
                            )}
                        </Button>
                    </CardContent>
                </Card>
            </main>
        </>
    );
}

    