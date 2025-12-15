
"use client";

import { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { LoaderCircle, Send, AlertTriangle, MessageSquare, RefreshCcw, Copy, Check, Sparkles } from 'lucide-react';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { AnimatePresence, motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { generateOpeningQuestion } from '@/ai/flows/generate-opening-question';
import { generateInitialReflection, type GenerateInitialReflectionInput } from '@/ai/flows/generate-initial-reflection';
import { continueConversation, type ContinueConversationInput } from '@/ai/flows/continue-conversation';
import GeminiIcon from '../ui/gemini-icon';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from '../ui/dialog';
import Link from 'next/link';
import { useFirebase, useUser, addDocumentNonBlocking, updateDocumentNonBlocking } from '@/firebase';
import { collection, serverTimestamp, doc } from 'firebase/firestore';
import type { ReflectionSubmission, ConversationTurn } from '@/lib/types';


interface ReflectionInputProps {
    selectedPassage: {
        id: string;
        title: string;
        book: string;
        verse: string;
        fullText: string;
    };
    onReset: () => void;
}

type ViewState = 'presenting' | 'loading' | 'conversing';

export default function ReflectionInput({ selectedPassage, onReset }: ReflectionInputProps) {
  const [userResponse, setUserResponse] = useState('');
  const [conversationHistory, setConversationHistory] = useState<ConversationTurn[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [viewState, setViewState] = useState<ViewState>('presenting');
  const [copiedMessageIndex, setCopiedMessageIndex] = useState<number | null>(null);
  const [reflectionDocId, setReflectionDocId] = useState<string | null>(null);
  const { toast } = useToast();
  const conversationEndRef = useRef<HTMLDivElement>(null);
  const { firestore } = useFirebase();
  const { user } = useUser();

  const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setUserResponse(e.target.value);
    if (error) setError(null);
  };

  const handleCopy = (textToCopy: string, index: number) => {
    navigator.clipboard.writeText(textToCopy);
    setCopiedMessageIndex(index);
    toast({
        title: "Response Copied",
        description: "The AI's response has been copied to your clipboard.",
    });
    setTimeout(() => setCopiedMessageIndex(null), 2000);
  };

  const startConversation = async () => {
      setViewState('loading');
      setIsLoading(true);
      setError(null);
      try {
        const result = await generateOpeningQuestion({
          passageTitle: selectedPassage.title,
        });

        const initialHistory: ConversationTurn[] = [
          { role: 'model', content: result.openingQuestion }
        ];
        setConversationHistory(initialHistory);
        setViewState('conversing');

      } catch (err) {
        let errorMessage = 'An unexpected error occurred while starting the conversation.';
        if (err instanceof Error) {
            errorMessage = err.message;
        }
        setError(errorMessage);
        toast({
            variant: 'destructive',
            title: 'Error',
            description: 'Could not start the conversation. Please try again.',
        });
        setViewState('presenting'); // Go back to the presentation card on error
      } finally {
        setIsLoading(false);
      }
    };


  const handleSubmit = async () => {
    if (userResponse.trim().length < 5) {
        setError("Please write a bit more.");
        return;
    }

    setIsLoading(true);
    setError(null);
    
    const currentTurn: ConversationTurn = { role: 'user', content: userResponse };
    const tempHistory: ConversationTurn[] = [...conversationHistory, currentTurn];
    setConversationHistory(tempHistory); // Optimistically update UI
    setUserResponse('');
    
    try {
      let aiResponse: string;

      // If this is the first user response, use the specialized initial reflection flow
      if (conversationHistory.length === 1) {
        const input: GenerateInitialReflectionInput = {
            passage: selectedPassage.fullText,
            reflectionText: userResponse
        };
        const result = await generateInitialReflection(input);
        aiResponse = result.acknowledgment;
      } else {
        // For all subsequent responses, use the general conversation flow
        const input: ContinueConversationInput = {
            passage: selectedPassage.fullText,
            history: tempHistory
        };
        const result = await continueConversation(input);
        aiResponse = result.response;
      }
        
      const newHistory = [...tempHistory, { role: 'model', content: aiResponse }];
      setConversationHistory(newHistory);
        
        // Save logic
        if (user && firestore) {
          if (reflectionDocId) {
            // Update existing document
            const docRef = doc(firestore, `users/${user.uid}/reflections/${reflectionDocId}`);
            updateDocumentNonBlocking(docRef, {
                conversationHistory: newHistory
            });
          } else {
            // Create new document
            const reflectionData: Omit<ReflectionSubmission, 'id' | 'createdAt'> = {
              userId: user.uid,
              passageTitle: selectedPassage.title,
              passageText: selectedPassage.fullText,
              conversationHistory: newHistory,
            };
            const reflectionsCollection = collection(firestore, `users/${user.uid}/reflections`);
            const newDocRef = await addDocumentNonBlocking(reflectionsCollection, {
                ...reflectionData,
                createdAt: serverTimestamp()
            });
            if (newDocRef) {
              setReflectionDocId(newDocRef.id);
            }
          }
        }

    } catch (err) {
        setError('There was an error continuing the conversation. Please try again.');
        // Revert optimistic update on error if desired
        setConversationHistory(tempHistory.slice(0, -1));
        toast({ variant: 'destructive', title: 'Error', description: 'Could not get a response.' });
    } finally {
        setIsLoading(false);
    }
  };

  const handleEndAndRestart = () => {
    onReset();
  };

  useEffect(() => {
    if (viewState === 'conversing') {
      conversationEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [conversationHistory, viewState]);

  return (
    <div className="w-full max-w-3xl mx-auto flex flex-col items-center space-y-8">
      
      <AnimatePresence mode="wait">
        {viewState === 'presenting' && (
            <motion.div
                key="presenting-state"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="w-full"
            >
                <Card className="bg-card/80 backdrop-blur-sm border-border shadow-xl w-full max-w-2xl mx-auto">
                    <CardHeader className="text-center items-center">
                        <Sparkles className="w-12 h-12 text-primary" />
                        <CardTitle className="font-headline text-3xl">Your Investment Topic</CardTitle>
                        <CardDescription className="text-xl">Take a moment to consider the question you've discovered.</CardDescription>
                    </CardHeader>
                    <CardContent className="text-center space-y-4 p-8">
                        <p className="font-bold text-2xl text-accent">{selectedPassage.title}</p>
                        <blockquote className="text-2xl font-serif border-l-4 border-accent pl-4 text-left">
                          {selectedPassage.fullText}
                        </blockquote>
                    </CardContent>
                    <CardFooter className="flex-col gap-4">
                        <Button size="lg" onClick={startConversation} className="text-lg">
                            <MessageSquare className="mr-2 h-5 w-5" />
                            Discuss with ILP.expert
                        </Button>
                         <Button variant="ghost" onClick={handleEndAndRestart}>
                            Or, spin again
                        </Button>
                    </CardFooter>
                </Card>
            </motion.div>
        )}
        
        {viewState === 'loading' && (
             <motion.div
                key="sending-state"
                initial={{ opacity: 0, y: 20}}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="w-full"
             >
                <Card className="bg-card/80 backdrop-blur-sm border-border shadow-xl w-full max-w-md mx-auto">
                     <CardHeader className="text-center items-center">
                        <CardTitle className="font-headline text-3xl">Connecting to ILP.expert...</CardTitle>
                    </CardHeader>
                    <CardContent className="flex justify-center items-center py-8">
                        <LoaderCircle className="animate-spin h-12 w-12 text-primary" />
                    </CardContent>
                </Card>
             </motion.div>
        )}

        {viewState === 'conversing' && (
             <motion.div
                key="conversation-view"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="w-full space-y-6"
             >
                <Card className="bg-card/80 backdrop-blur-sm border-border shadow-xl">
                    <CardHeader>
                        <CardTitle className="font-headline text-3xl text-center">Your Conversation</CardTitle>
                         <div className="text-muted-foreground text-xl text-center">
                            Topic: <Dialog>
                                <DialogTrigger asChild>
                                    <strong className="text-accent cursor-pointer underline decoration-dotted">
                                        {selectedPassage.title}
                                    </strong>
                                </DialogTrigger>
                                <DialogContent className="max-w-xl">
                                    <DialogHeader>
                                        <DialogTitle className="font-headline text-3xl text-primary">{selectedPassage.title}</DialogTitle>
                                    </DialogHeader>
                                    <div className="text-lg max-h-[60vh] overflow-y-auto pr-4">
                                      {selectedPassage.fullText}
                                    </div>
                                </DialogContent>
                            </Dialog>
                        </div>
                    </CardHeader>
                    <CardContent className="space-y-6 p-4">
                        {conversationHistory.map((turn, index) => (
                            <div key={index} className={cn("group flex items-start gap-2", turn.role === 'user' ? 'justify-end' : 'justify-start')}>
                                {turn.role === 'model' && <GeminiIcon className="h-6 w-6 text-primary shrink-0 mt-1" />}
                                <div className={cn("max-w-xl p-4 text-lg", turn.role === 'user' ? 'bg-primary/90 text-primary-foreground' : 'bg-muted')}>
                                    {turn.content}
                                </div>
                                {turn.role === 'model' && (
                                    <Button variant="ghost" size="icon" className="h-8 w-8 shrink-0 opacity-0 group-hover:opacity-70 transition-opacity" onClick={() => handleCopy(turn.content, index)}>
                                        {copiedMessageIndex === index ? <Check className="h-4 w-4 text-green-500" /> : <Copy className="h-4 w-4" />}
                                    </Button>
                                )}
                            </div>
                        ))}
                        {isLoading && (
                            <div className="flex justify-start gap-2">
                                <GeminiIcon className="h-6 w-6 text-primary shrink-0 mt-1" />
                                <div className="max-w-xl p-4 text-lg bg-muted flex items-center">
                                    <LoaderCircle className="animate-spin h-5 w-5 text-muted-foreground" />
                                </div>
                            </div>
                        )}
                        <div ref={conversationEndRef} />
                    </CardContent>
                    <CardFooter className="pt-6 border-t flex-col items-stretch gap-4">
                         <Textarea
                            value={userResponse}
                            onChange={handleTextChange}
                            placeholder="Tell the expert your thoughts..."
                            className="w-full min-h-[100px] text-lg bg-background/50"
                            rows={3}
                            disabled={isLoading}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter' && !e.shiftKey) {
                                    e.preventDefault();
                                    handleSubmit();
                                }
                            }}
                        />
                         {error && (
                            <p className="text-destructive mt-2 flex items-center gap-2">
                            <AlertTriangle className="h-4 w-4" /> {error}
                            </p>
                        )}
                        <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
                            <p className="text-lg text-muted-foreground text-center sm:text-left">
                              {user ? "Your conversation is saved automatically." : <span className="text-xl">This conversation is not saved. <Link href='/login' className='text-primary underline'>Sign in</Link> to save your history.</span> }
                            </p>
                            <div className="flex gap-4">
                                <Button variant="outline" size="lg" onClick={handleEndAndRestart}>
                                    End & Start New
                                </Button>
                                <Button size="lg" onClick={handleSubmit} disabled={isLoading || userResponse.trim().length === 0} className="bg-primary text-primary-foreground hover:bg-primary/90">
                                    <Send className="mr-2 h-4 w-4" />
                                    {isLoading ? <LoaderCircle className="animate-spin" /> : "Send"}
                                </Button>
                            </div>
                        </div>
                    </CardFooter>
                </Card>
             </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
