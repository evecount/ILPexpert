
"use client";

import { useState } from 'react';
import { useForm, SubmitHandler } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { motion, AnimatePresence } from 'framer-motion';

import Header from '@/components/layout/Header';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { LoaderCircle, Send, ShieldQuestion } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Textarea } from '@/components/ui/textarea';

const FormSchema = z.object({
  name: z.string().min(2, 'Please enter your name.').max(50, 'Name is too long.'),
  email: z.string().email('Please enter a valid email.'),
  question: z.string().min(10, 'Please enter a question of at least 10 characters.').max(500, 'Your question is too long.'),
});

type FormData = z.infer<typeof FormSchema>;

type ViewState = 'form' | 'loading' | 'submitted';

export default function GiftPage() {
  const [viewState, setViewState] = useState<ViewState>('form');
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const form = useForm<FormData>({
    resolver: zodResolver(FormSchema),
    defaultValues: { name: '', email: '', question: '' },
  });

  const onSubmit: SubmitHandler<FormData> = async (data) => {
    setIsLoading(true);
    setViewState('loading');

    // Simulate sending the question to a financial planner
    await new Promise(resolve => setTimeout(resolve, 1500));

    setIsLoading(false);
    setViewState('submitted');
    toast({
      title: 'Question Sent!',
      description: 'A financial planner will review your question and get back to you shortly.',
    });
  };

  const handleReset = () => {
    setViewState('form');
    form.reset();
  };

  const renderContent = () => {
    switch (viewState) {
      case 'loading':
        return (
          <motion.div
            key="loading"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="w-full max-w-lg"
          >
            <Card className="bg-card/70 p-4 md:p-8 rounded-2xl shadow-xl border">
              <CardHeader className="text-center items-center">
                <LoaderCircle className="w-12 h-12 text-primary animate-spin" />
                <CardTitle className="font-headline text-4xl">Submitting your question...</CardTitle>
                <CardDescription className="text-xl font-serif">
                  Connecting you with an expert...
                </CardDescription>
              </CardHeader>
            </Card>
          </motion.div>
        );

      case 'submitted':
        return (
          <motion.div
            key="result"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-lg"
          >
            <Card className="bg-card/70 p-4 md:p-8 rounded-2xl shadow-xl border">
                <CardHeader className="text-center items-center">
                    <Send className="w-12 h-12 text-primary" />
                    <CardTitle className="font-headline text-4xl">Question Sent!</CardTitle>
                    <CardDescription className="text-xl font-serif">
                        Thank you for your inquiry. A qualified financial planner will be in touch with you soon to discuss your question.
                    </CardDescription>
                </CardHeader>
                <CardContent className="flex justify-center">
                    <Button onClick={handleReset} variant="outline" size="lg" className="text-lg">
                        Ask Another Question
                    </Button>
                </CardContent>
            </Card>
          </motion.div>
        );

      case 'form':
      default:
        return (
          <motion.div
            key="form"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="w-full max-w-lg"
          >
            <Card className="bg-card/70 p-4 md:p-8 rounded-2xl shadow-xl border">
              <CardHeader className="text-center items-center">
                <ShieldQuestion className="w-12 h-12 text-primary" />
                <CardTitle className="font-headline text-4xl">Ask a Financial Planner</CardTitle>
                <CardDescription className="text-xl font-serif">
                  Have a question about a fund or an investment concept? Submit it here for a professional response.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                    <FormField
                      control={form.control}
                      name="name"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-lg">Your Name</FormLabel>
                          <FormControl>
                            <Input
                              placeholder="E.g., Jane Doe"
                              {...field}
                              className="text-lg py-6"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="email"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-lg">Your Email</FormLabel>
                          <FormControl>
                            <Input
                              placeholder="E.g., jane.doe@example.com"
                              {...field}
                              className="text-lg py-6"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                     <FormField
                      control={form.control}
                      name="question"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-lg">Your Question</FormLabel>
                          <FormControl>
                            <Textarea
                              placeholder="E.g., 'What is the difference between protection and investment in an ILP?'"
                              {...field}
                              className="text-lg min-h-[120px]"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <Button type="submit" size="lg" className="w-full text-lg" disabled={isLoading}>
                      {isLoading ? (
                        <LoaderCircle className="animate-spin" />
                      ) : (
                        <>
                          <Send className="mr-2" />
                          Send Question to a Planner
                        </>
                      )}
                    </Button>
                  </form>
                </Form>
              </CardContent>
            </Card>
          </motion.div>
        );
    }
  };

  return (
    <>
      <Header />
      <main className="container mx-auto px-4 flex flex-col items-center justify-center flex-grow py-8 md:py-16">
        <AnimatePresence mode="wait">
          {renderContent()}
        </AnimatePresence>
      </main>
    </>
  );
}
