
"use client";

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { LoaderCircle, Send, AlertTriangle, Feather } from 'lucide-react';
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

type ViewState = 'reading' | 'writing' | 'sending' | 'sent';

export default function ReflectionInput({ selectedPsalm }: ReflectionInputProps) {
  const [reflectionText, setReflectionText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [viewState, setViewState] = useState<ViewState>('reading');
  const { toast } = useToast();

  const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setReflectionText(e.target.value);
    if (error) setError(null);
  };

  const handleSubmit = async () => {
    if (reflectionText.trim().length < 10) {
      setError("Please share a little more from your heart.");
      return;
    }

    setIsLoading(true);
    setError(null);
    setViewState('sending');

    try {
      // Simulate a network request to "send" the prayer
      await new Promise(resolve => setTimeout(resolve, 1500));

      console.log('Psalm:', selectedPsalm.title);
      console.log('Reflection:', reflectionText);
      
      setViewState('sent');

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
      setViewState('writing'); // Return to writing view on error
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full max-w-3xl mx-auto flex flex-col items-center space-y-8">
      
        <motion.div
            key="psalm-text"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="w-full"
        >
            <Card className="bg-transparent border-0 shadow-none">
                <CardHeader className="text-center">
                    <CardTitle className="font-headline text-4xl text-primary">{selectedPsalm.title}</CardTitle>
                </CardHeader>
                <CardContent>
                    <blockquote className="text-center text-2xl text-foreground/80 leading-relaxed p-6 bg-primary/5 rounded-lg border-2 border-primary">
                        {selectedPsalm.fullText}
                    </blockquote>
                </CardContent>
            </Card>
        </motion.div>
      
      <AnimatePresence mode="wait">
        {viewState === 'reading' && (
             <motion.div
                key="reveal-button"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1, transition: { delay: 0.5 } }}
                exit={{ opacity: 0 }}
             >
                <Button size="lg" onClick={() => setViewState('writing')} className="text-lg">
                    <Feather className="mr-2" />
                    Share What's on Your Heart
                </Button>
            </motion.div>
        )}

        {viewState === 'writing' && (
            <motion.div
                key="input-card"
                className="w-full"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
            >
                <Card className="bg-card/80 backdrop-blur-sm border-border shadow-xl">
                    <CardHeader className="text-center">
                        <CardTitle className="font-headline text-3xl">What is on your heart today?</CardTitle>
                        <CardDescription className="text-xl">With this psalm in mind, share your thoughts, your worries, your joys. This is a safe and private space.</CardDescription>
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
                    <CardFooter className="flex justify-end">
                        <Button size="lg" onClick={handleSubmit} disabled={isLoading} className="text-lg">
                                <Send className="mr-2" />
                                Send Reflection
                        </Button>
                    </CardFooter>
                </Card>
            </motion.div>
        )}

        {(viewState === 'sending' || viewState === 'sent') && (
             <motion.div
                key="sending-state"
                initial={{ opacity: 1 }}
                animate={{ opacity: viewState === 'sending' ? 1 : 0, y: viewState === 'sending' ? 0 : -50 }}
                transition={{ duration: 1.5, ease: "easeInOut" }}
                className="w-full"
             >
                {viewState === 'sending' && (
                    <Card className="bg-card/80 backdrop-blur-sm border-border shadow-xl">
                         <CardHeader className="text-center">
                            <CardTitle className="font-headline text-3xl">Sending your prayer...</CardTitle>
                        </CardHeader>
                        <CardContent className="flex justify-center items-center py-8">
                            <LoaderCircle className="animate-spin h-12 w-12 text-primary" />
                        </CardContent>
                    </Card>
                )}
             </motion.div>
        )}
      </AnimatePresence>

       {viewState === 'sent' && (
            <motion.div
                key="sent-confirmation"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0, transition: { delay: 0.5, duration: 1 } }}
                className="text-center space-y-4 py-8"
            >
                <Feather className="h-16 w-16 text-primary mx-auto" />
                <h2 className="font-headline text-4xl text-primary">Your prayer has been received.</h2>
                <p className="text-xl text-muted-foreground">May you find peace and comfort today.</p>
            </motion.div>
        )}

    </div>
  );
}
