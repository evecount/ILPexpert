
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
import { LoaderCircle, BookHeart, ArrowLeft, Send, Sparkles, HeartHandshake } from 'lucide-react';
import { generateVerseForName } from '@/ai/flows/generate-verse-for-name';
import { generatePastoralResponse } from '@/ai/flows/generate-pastoral-response';
import { useToast } from '@/hooks/use-toast';
import Logo from '@/components/Logo';
import { Textarea } from '@/components/ui/textarea';
import GeminiIcon from '@/components/ui/gemini-icon';

const FormSchema = z.object({
  name: z.string().min(2, 'Please enter a name.').max(50, 'Name is too long.'),
});

type FormData = z.infer<typeof FormSchema>;

interface VerseResult {
  verse: string;
  reference: string;
}

type ViewState = 'form' | 'loading' | 'result' | 'counseling';

export default function GiftPage() {
  const [viewState, setViewState] = useState<ViewState>('form');
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<VerseResult | null>(null);
  const [pastoralResponse, setPastoralResponse] = useState<string | null>(null);
  const [originalInput, setOriginalInput] = useState('');
  const { toast } = useToast();

  const form = useForm<FormData>({
    resolver: zodResolver(FormSchema),
    defaultValues: { name: '' },
  });

  const onSubmit: SubmitHandler<FormData> = async (data) => {
    setIsLoading(true);
    setResult(null);
    setPastoralResponse(null);
    setViewState('loading');
    setOriginalInput(data.name);

    try {
      // First, try to generate a verse
      const response = await generateVerseForName({ name: data.name });
      setResult(response);
      setViewState('result');
    } catch (verseError) {
      console.warn('Verse generation failed, attempting pastoral response.', verseError);
      try {
        // If verse generation fails (likely due to safety filter), try pastoral response
        const pastoralResult = await generatePastoralResponse({ name: data.name });
        setPastoralResponse(pastoralResult.response);
        setViewState('counseling');
      } catch (counselingError) {
        console.error('Pastoral response also failed:', counselingError);
        toast({
          variant: 'destructive',
          title: 'An Error Occurred',
          description: 'Could not process your request at this time. Please try again later.',
        });
        setViewState('form');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    setViewState('form');
    setResult(null);
    setPastoralResponse(null);
    setOriginalInput('');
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
                <CardTitle className="font-headline text-4xl">Seeking Inspiration...</CardTitle>
                <CardDescription className="text-xl font-serif">
                  A moment of reflection...
                </CardDescription>
              </CardHeader>
            </Card>
          </motion.div>
        );

      case 'result':
        return (
          <motion.div
            key="result"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-lg"
          >
            <Card className="bg-card/70 p-4 md:p-8 rounded-2xl shadow-xl border celestial-gradient">
              <CardHeader className="text-center items-center pb-2">
                <p className="font-serif text-2xl text-muted-foreground">A verse for</p>
                <CardTitle className="font-calligraphy text-7xl text-primary">{originalInput}</CardTitle>
              </CardHeader>
              <CardContent className="text-center">
                <blockquote className="font-serif text-3xl text-foreground/90 leading-snug my-6">
                  “{result?.verse}”
                </blockquote>
                <p className="font-headline text-2xl text-accent/80">— {result?.reference}</p>
              </CardContent>
              <div className="flex justify-center p-6">
                <Button onClick={handleReset} variant="outline" size="lg" className="text-lg">
                  <ArrowLeft className="mr-2 h-5 w-5" />
                  Find Another
                </Button>
              </div>
              <div className="flex flex-col items-center justify-center gap-2 pt-4 border-t border-primary/20">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Logo className="h-6 w-6" />
                  <span className="font-sans font-bold">PsalmReading.Club</span>
                </div>
                <CardDescription className="text-center text-sm">
                  Screenshot this card to share it!
                </CardDescription>
              </div>
            </Card>
          </motion.div>
        );

      case 'counseling':
        return (
          <motion.div
            key="counseling"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="w-full max-w-lg"
          >
            <Card className="bg-card/70 p-4 md:p-8 rounded-2xl shadow-xl border">
              <CardHeader className="text-center items-center">
                <HeartHandshake className="w-12 h-12 text-primary" />
                <CardTitle className="font-headline text-4xl">A Quiet Word</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex items-start gap-3">
                  <GeminiIcon className="h-6 w-6 text-primary shrink-0 mt-1" />
                  <div className="max-w-xl rounded-2xl p-4 text-lg bg-muted rounded-bl-none">
                    {pastoralResponse}
                  </div>
                </div>
                <Textarea
                  placeholder="This is a safe space to share what's on your mind..."
                  className="w-full min-h-[120px] text-lg bg-background/50"
                  rows={4}
                />
              </CardContent>
              <CardContent className="flex flex-col sm:flex-row gap-4 justify-end">
                <Button onClick={handleReset} variant="outline" size="lg" className="text-lg">
                  Start Over
                </Button>
                <Button size="lg" className="text-lg">
                  <Send className="mr-2" /> Send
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
                <BookHeart className="w-12 h-12 text-primary" />
                <CardTitle className="font-headline text-4xl">Gift a Verse</CardTitle>
                <CardDescription className="text-xl font-serif">
                  Enter a name to receive a personalized scripture, perfect for sharing with someone you care about.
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
                          <FormLabel className="text-lg">Recipient's Name</FormLabel>
                          <FormControl>
                            <Input
                              placeholder="E.g., Michael, Sarah, David..."
                              {...field}
                              className="text-lg py-7 text-center"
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
                        'Find a Verse'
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
