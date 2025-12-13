
"use client";

import { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { LoaderCircle, Send, AlertTriangle, Feather, BookHeart, Sparkles } from 'lucide-react';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { AnimatePresence, motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { generateInitialReflection } from '@/ai/flows/generate-initial-reflection';
import GeminiIcon from '../ui/gemini-icon';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '../ui/tooltip';

interface ReflectionInputProps {
    selectedPassage: {
        id: string;
        title: string;
        book: string;
        verse: string;
        fullText: string;
    };
}

type ViewState = 'reading' | 'writing' | 'sending' | 'sent' | 'reflecting';

export default function ReflectionInput({ selectedPassage }: ReflectionInputProps) {
  const [reflectionText, setReflectionText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [viewState, setViewState] = useState<ViewState>('reading');
  const [showPopupButton, setShowPopupButton] = useState(false);
  const [aiAcknowledgment, setAiAcknowledgment] = useState('');
  const { toast } = useToast();
  const scrollRef = useRef<HTMLDivElement>(null);

  const handleScroll = () => {
    if (scrollRef.current) {
      const { scrollTop, scrollHeight, clientHeight } = scrollRef.current;
      if (scrollHeight <= clientHeight) {
        setShowPopupButton(false);
        return;
      }
      const scrollPercent = scrollTop / (scrollHeight - clientHeight);
      
      if (scrollPercent > 0.4 && scrollPercent < 0.7) {
        if (!showPopupButton) setShowPopupButton(true);
      } else {
        if (showPopupButton) setShowPopupButton(false);
      }
    }
  };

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
      const result = await generateInitialReflection({
        passage: selectedPassage.fullText,
        reflectionText: reflectionText,
      });

      setAiAcknowledgment(result.acknowledgment);
      setViewState('reflecting');

    } catch (err) {
      let errorMessage = 'An unexpected error occurred while seeking a reflection.';
      if (err instanceof Error) {
        errorMessage = err.message;
      }
      setError(errorMessage);
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Could not process your reflection. Please try again.',
      });
      setViewState('writing');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full max-w-3xl mx-auto flex flex-col items-center space-y-8">
      
      <AnimatePresence mode="wait">
        {viewState === 'reading' && (
             <motion.div
                key="psalm-reading"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0, y: -50 }}
                className="w-full relative"
            >
                <Card className="bg-transparent border-0 shadow-none">
                    <CardHeader className="text-center">
                        <CardTitle className="font-headline text-4xl text-primary">{selectedPassage.title}</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div 
                            ref={scrollRef}
                            onScroll={handleScroll}
                            className={cn("relative text-2xl text-foreground leading-relaxed p-6 bg-primary/5 rounded-lg border-2 border-primary h-96 overflow-y-auto", "hide-scrollbar")}
                        >
                            <p>{selectedPassage.fullText}</p>
                            
                             <AnimatePresence>
                                {showPopupButton && (
                                    <motion.div
                                        initial={{ opacity: 0, scale: 0.9 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        exit={{ opacity: 0, scale: 0.9 }}
                                        className="fixed inset-0 flex items-center justify-center pointer-events-none z-20"
                                    >
                                        <Button
                                            size="lg"
                                            onClick={() => setViewState('writing')}
                                            className="shadow-xl bg-primary text-primary-foreground hover:bg-primary/90 text-lg pointer-events-auto"
                                        >
                                            <Feather className="mr-2 h-5 w-5" />
                                            Share your reflection
                                        </Button>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>
                    </CardContent>
                    <CardFooter className="flex justify-center mt-4">
                        <Button 
                            size="lg"
                            onClick={() => setViewState('writing')}
                            className="shadow-xl bg-primary text-primary-foreground hover:bg-primary/90 text-lg"
                        >
                            <Feather className="mr-2 h-5 w-5" />
                            Share your reflection
                        </Button>
                    </CardFooter>
                </Card>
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
                        <CardDescription className="text-xl">
                            With <TooltipProvider><Tooltip><TooltipTrigger>
                                <strong className="text-accent cursor-pointer underline decoration-dotted">
                                    {selectedPassage.title}
                                </strong>
                            </TooltipTrigger><TooltipContent className="max-w-xs text-base"><p>{selectedPassage.fullText}</p></TooltipContent></Tooltip></TooltipProvider> in mind, share your thoughts. This is a private space.
                        </CardDescription>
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
                        <Button size="lg" onClick={handleSubmit} disabled={isLoading} className="text-lg bg-primary text-primary-foreground hover:bg-primary/90">
                                <Send className="mr-2" />
                                Send Reflection
                        </Button>
                    </CardFooter>
                </Card>
            </motion.div>
        )}

        {viewState === 'sending' && (
             <motion.div
                key="sending-state"
                initial={{ opacity: 0, y: 20}}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="w-full"
             >
                <Card className="bg-card/80 backdrop-blur-sm border-border shadow-xl w-full max-w-md mx-auto">
                     <CardHeader className="text-center items-center">
                        <CardTitle className="font-headline text-3xl">Seeking a Reflection...</CardTitle>
                    </CardHeader>
                    <CardContent className="flex justify-center items-center py-8">
                        <LoaderCircle className="animate-spin h-12 w-12 text-primary" />
                    </CardContent>
                </Card>
             </motion.div>
        )}

       {viewState === 'reflecting' && (
            <motion.div
                key="sent-confirmation"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-center space-y-6 py-8"
            >
                <p className="text-2xl text-foreground/90 max-w-2xl mx-auto italic">"{aiAcknowledgment}"</p>
                <div className="flex items-center justify-center gap-2 text-xl text-muted-foreground pt-4">
                  <span>May you find peace and comfort today.</span>
                  <GeminiIcon className="h-5 w-5 opacity-70" />
                </div>
            </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}

    