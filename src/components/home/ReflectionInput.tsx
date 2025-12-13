
"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { generateInitialReflection } from '@/ai/flows/generate-initial-reflection';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { LoaderCircle, Send, AlertTriangle } from 'lucide-react';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { AnimatePresence, motion } from 'framer-motion';

export default function ReflectionInput() {
  const [reflectionText, setReflectionText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();
  const { toast } = useToast();

  const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setReflectionText(e.target.value);
  };

  const handleSubmit = async () => {
    if (reflectionText.trim().length < 10) {
      setError("Please share a little more from your heart.");
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      // We no longer need a preview, we just need to store the initial text
      // and move to the next step. The AI validation can happen in the background
      // or on the next page.
      localStorage.setItem('initialReflection', reflectionText);
      
      // We'll create a new, simplified journey data object
      const journeyData = {
        initialReflection: reflectionText
      };
      localStorage.setItem('psalmReadingFormData', JSON.stringify(journeyData));

      router.push('/reading');

    } catch (err) {
      let errorMessage = 'An unexpected error occurred.';
      if (err instanceof Error) {
        errorMessage = err.message;
      }
      setError(errorMessage);
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Could not begin the reflection process. Please try again.',
      });
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto">
      <AnimatePresence mode="wait">
        <motion.div
          key="input"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
        >
          <Card className="bg-card/60 border-primary/20">
            <CardHeader>
              <CardTitle className="font-headline text-3xl">What is on your heart today?</CardTitle>
              <CardDescription className="text-lg">Share your thoughts, your worries, your joys. This is a safe and private space.</CardDescription>
            </CardHeader>
            <CardContent>
              <Textarea
                value={reflectionText}
                onChange={handleTextChange}
                placeholder="Type your reflection here..."
                className="w-full min-h-[150px] text-lg bg-background/50"
                rows={5}
                disabled={isLoading}
              />
              {error && (
                <p className="text-destructive mt-2 flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4" /> {error}
                </p>
              )}
            </CardContent>
            <CardFooter>
              <Button size="lg" onClick={handleSubmit} disabled={isLoading} className="w-full text-lg">
                {isLoading ? (
                  <>
                    <LoaderCircle className="animate-spin mr-2" />
                    Processing...
                  </>
                ) : (
                  <>
                    <Send className="mr-2" />
                    Begin Reflection
                  </>
                )}
              </Button>
            </CardFooter>
          </Card>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
