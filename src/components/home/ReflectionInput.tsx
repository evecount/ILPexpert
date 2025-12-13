
"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { LoaderCircle, Send, AlertTriangle } from 'lucide-react';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { AnimatePresence, motion } from 'framer-motion';

interface ReflectionInputProps {
    selectedPsalm: {
        id: string;
        title: string;
        verse: string;
        fullText: string;
    };
}

export default function ReflectionInput({ selectedPsalm }: ReflectionInputProps) {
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
      // This is a placeholder for where you might handle the reflection submission
      // For now, we'll just log it and proceed.
      console.log('Psalm:', selectedPsalm.title);
      console.log('Reflection:', reflectionText);

      // Simulate a network request
      await new Promise(resolve => setTimeout(resolve, 1000));

      toast({
        title: "Reflection Captured",
        description: "Your thoughts have been noted.",
      });

      // Here you would navigate to the next step or show a result
      // For demonstration, we'll just clear the input.
      // setReflectionText(''); 

    } catch (err) {
      let errorMessage = 'An unexpected error occurred.';
      if (err instanceof Error) {
        errorMessage = err.message;
      }
      setError(errorMessage);
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Could not process your reflection. Please try again.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full max-w-3xl mx-auto">
      <AnimatePresence mode="wait">
        <motion.div
          key="input"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
        >
          <Card className="bg-transparent border-0 shadow-none">
            <CardHeader className="text-center">
              <CardTitle className="font-headline text-4xl text-primary">{selectedPsalm.title}</CardTitle>
            </CardHeader>
            <CardContent>
                <blockquote className="text-center text-lg md:text-xl text-foreground/80 leading-relaxed italic border-l-4 border-primary/50 pl-6 pr-6 py-4 bg-primary/5 rounded-lg max-w-2xl mx-auto">
                    {selectedPsalm.fullText}
                </blockquote>
            </CardContent>
            <CardHeader>
              <CardTitle className="font-headline text-3xl">What is on your heart today?</CardTitle>
              <CardDescription className="text-lg">With this psalm in mind, share your thoughts, your worries, your joys. This is a safe and private space.</CardDescription>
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
            <CardFooter className="flex justify-between">
               <Button size="lg" onClick={handleSubmit} disabled={isLoading} className="text-lg">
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
