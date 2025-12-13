"use client";

import { useEffect, useState } from 'react';
import { useAuth, initiateEmailSignUp, initiateEmailSignIn } from '@/firebase';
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
                    </CardContent>
                </Card>
            </main>
        </>
    );
}
