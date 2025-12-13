
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useAuth, initiateEmailSignUp, initiateEmailSignIn } from '@/firebase';
import { fetchSignInMethodsForEmail } from 'firebase/auth';

import Header from '@/components/layout/Header';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import { LoaderCircle } from 'lucide-react';
import { GlowingCard } from '@/components/ui/glowing-card';
import { GlowingButton } from '@/components/ui/glowing-button';

const signUpSchema = z.object({
  email: z.string().email({ message: 'Invalid email address.' }),
  password: z.string().min(6, { message: 'Password must be at least 6 characters.' }),
});

const signInSchema = z.object({
  email: z.string().email({ message: 'Invalid email address.' }),
  password: z.string().min(1, { message: 'Password is required.' }),
});

export default function LoginPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('signin');
  const auth = useAuth();
  const router = useRouter();
  const { toast } = useToast();

  const signUpForm = useForm<z.infer<typeof signUpSchema>>({
    resolver: zodResolver(signUpSchema),
    defaultValues: { email: '', password: '' },
  });

  const signInForm = useForm<z.infer<typeof signInSchema>>({
    resolver: zodResolver(signInSchema),
    defaultValues: { email: '', password: '' },
  });

  const handleSignUp = async (values: z.infer<typeof signUpSchema>) => {
    if (!auth) return;
    setIsLoading(true);
    try {
      await initiateEmailSignUp(auth, values.email, values.password);
      toast({ title: 'Account Created!', description: "You are now signed in and your progress has been saved." });
      router.push('/dashboard');
    } catch (error: any) {
      let description = "An unexpected error occurred. Please try again.";
      if (error.code === 'auth/email-already-in-use') {
        description = "This email is already registered. Please sign in instead.";
        setActiveTab('signin');
        signInForm.setValue('email', values.email); // Pre-fill the sign-in form
      }
      toast({ variant: 'destructive', title: 'Sign Up Failed', description });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignIn = async (values: z.infer<typeof signInSchema>) => {
    if (!auth) return;
    setIsLoading(true);
    try {
      await initiateEmailSignIn(auth, values.email, values.password);
      toast({ title: 'Signed In', description: 'Welcome back!' });
      router.push('/dashboard');
    } catch (error: any) {
      let description = "An unexpected error occurred. Please try again.";
      if (error.code === 'auth/invalid-credential') {
        try {
          // Check if an account exists with this email
          const signInMethods = await fetchSignInMethodsForEmail(auth, values.email);
          if (signInMethods.length > 0) {
            // Account exists, so the password must be wrong
            description = "Incorrect password. Please try again or reset your password.";
          } else {
            // No account exists with this email
            description = "No account found with this email. Would you like to create one?";
            setActiveTab('signup');
            signUpForm.setValue('email', values.email); // Pre-fill the sign-up form
          }
        } catch (checkError) {
            // Fallback if the check fails for some reason
            description = "The email or password you entered is incorrect.";
        }
      }
      toast({ variant: 'destructive', title: 'Sign In Failed', description });
    } finally {
      setIsLoading(false);
    }
  };
  

  return (
    <>
      <Header />
      <div className="container mx-auto px-4 py-8 md:py-16 flex items-center justify-center flex-grow">
        <GlowingCard>
          <Card className="w-full max-w-md">
            <Tabs value={activeTab} className="w-full" onValueChange={setActiveTab}>
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="signin">Sign In</TabsTrigger>
                <TabsTrigger value="signup">Create Account</TabsTrigger>
              </TabsList>
              
              <TabsContent value="signin">
                <CardHeader>
                  <CardTitle className="font-headline text-3xl">Welcome Back</CardTitle>
                  <CardDescription>Sign in to access your profile and past readings.</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <Form {...signInForm}>
                      <form onSubmit={signInForm.handleSubmit(handleSignIn)} className="space-y-4">
                        <FormField
                          control={signInForm.control}
                          name="email"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Email</FormLabel>
                              <FormControl>
                                <Input placeholder="you@example.com" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={signInForm.control}
                          name="password"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Password</FormLabel>
                              <FormControl>
                                <Input type="password" placeholder="••••••••" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <GlowingButton type="submit" disabled={isLoading}>
                          {isLoading ? <LoaderCircle className="animate-spin" /> : 'Sign In'}
                        </GlowingButton>
                      </form>
                    </Form>
                  </div>
                </CardContent>
              </TabsContent>
              
              <TabsContent value="signup">
                <CardHeader>
                  <CardTitle className="font-headline text-3xl">Create an Account</CardTitle>
                  <CardDescription>Join the club to save your readings and track your journey.</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <Form {...signUpForm}>
                      <form onSubmit={signUpForm.handleSubmit(handleSignUp)} className="space-y-4">
                        <FormField
                          control={signUpForm.control}
                          name="email"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Email</FormLabel>
                              <FormControl>
                                <Input placeholder="you@example.com" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={signUpForm.control}
                          name="password"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Password</FormLabel>
                              <FormControl>
                                <Input type="password" placeholder="••••••••" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <GlowingButton type="submit" disabled={isLoading}>
                          {isLoading ? <LoaderCircle className="animate-spin" /> : 'Create Account'}
                        </GlowingButton>
                      </form>
                    </Form>
                  </div>
                </CardContent>
              </TabsContent>

            </Tabs>
          </Card>
        </GlowingCard>
      </div>
    </>
  );
}
