
"use client";

import { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { LoaderCircle, Send, AlertTriangle, Feather, Sparkles, MessageSquare, RefreshCcw, Copy, Check } from 'lucide-react';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { AnimatePresence, motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { generateInitialReflection } from '@/ai/flows/generate-initial-reflection';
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

type ViewState = 'reading' | 'writing' | 'sending' | 'conversing';

export default function ReflectionInput({ selectedPassage, onReset }: ReflectionInputProps) {
  const [reflectionText, setReflectionText] = useState('');
  const [conversationHistory, setConversationHistory] = useState<ConversationTurn[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [viewState, setViewState] = useState<ViewState>('reading');
  const [copiedMessageIndex, setCopiedMessageIndex] = useState<number | null>(null);
  const [reflectionDocId, setReflectionDocId] = useState<string | null>(null);
  const { toast } = useToast();
  const conversationEndRef = useRef<HTMLDivElement>(null);
  const { firestore } = useFirebase();
  const { user } = useUser();

  const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setReflectionText(e.target.value);
    if (error) setError(null);
  };

  const handleCopy = (textToCopy: string, index: number) => {
    navigator.clipboard.writeText(textToCopy);
    setCopiedMessageIndex(index);
    toast({
        title: "Reflection Copied",
        description: "The AI's response has been copied to your clipboard.",
    });
    setTimeout(() => setCopiedMessageIndex(null), 2000);
  };

  const handleInitialSubmit = async () => {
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

      const initialHistory: ConversationTurn[] = [
          { role: 'user', content: reflectionText },
          { role: 'model', content: result.acknowledgment }
      ];
      setConversationHistory(initialHistory);
      
      if (user && firestore) {
        const reflectionData: Omit<ReflectionSubmission, 'id' | 'createdAt'> = {
          userId: user.uid,
          passageTitle: selectedPassage.title,
          passageText: selectedPassage.fullText,
          conversationHistory: initialHistory,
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

      setReflectionText('');
      setViewState('conversing');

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

  const handleFollowUpSubmit = async () => {
    if (reflectionText.trim().length < 5) {
        setError("Please write a bit more.");
        return;
    }

    setIsLoading(true);
    setError(null);
    
    const currentTurn: ConversationTurn = { role: 'user', content: reflectionText };
    const tempHistory: ConversationTurn[] = [...conversationHistory, currentTurn];
    
    try {
        const input: ContinueConversationInput = {
            passage: selectedPassage.fullText,
            history: tempHistory
        };
        const result = await continueConversation(input);
        
        const newHistory = [...tempHistory, { role: 'model', content: result.response }];
        setConversationHistory(newHistory);
        setReflectionText('');

        if (user && firestore && reflectionDocId) {
            const docRef = doc(firestore, `users/${user.uid}/reflections/${reflectionDocId}`);
            updateDocumentNonBlocking(docRef, {
                conversationHistory: newHistory
            });
        }

    } catch (err) {
        setError('There was an error continuing the conversation. Please try again.');
        toast({ variant: 'destructive', title: 'Error', description: 'Could not get a response.' });
    } finally {
        setIsLoading(false);
    }
  };

  const handleEndAndRestart = () => {
    window.location.assign('/');
  };

  useEffect(() => {
    if (viewState === 'conversing') {
      conversationEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [conversationHistory, viewState]);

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
                            className={cn("relative text-2xl text-foreground leading-relaxed p-6 bg-primary/5 rounded-lg border-2 border-primary")}
                        >
                            <p>{selectedPassage.fullText}</p>
                        </div>
                    </CardContent>
                    <CardFooter className="flex flex-col sm:flex-row gap-4 justify-center mt-4">
                        <Button 
                            variant="outline"
                            size="lg"
                            onClick={onReset}
                            className="shadow-xl text-lg"
                        >
                            <RefreshCcw className="mr-2 h-5 w-5" />
                            Find Another Passage
                        </Button>
                        <Button 
                            size="lg"
                            onClick={() => setViewState('writing')}
                            className="shadow-xl bg-primary text-primary-foreground hover:bg-primary/90 text-lg"
                        >
                            <Feather className="mr-2 h-5 w-5" />
                            What's in your heart today?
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
                        <div className="text-muted-foreground text-xl">
                            With <Dialog>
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
                            </Dialog> in mind, take a moment for quiet reflection. This is a private space for your thoughts alone.
                        </div>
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
                        <Button size="lg" onClick={handleInitialSubmit} disabled={isLoading} className="text-lg bg-primary text-primary-foreground hover:bg-primary/90">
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
                            Continuing your reflection on <Dialog>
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
                                <div className={cn("max-w-xl rounded-2xl p-4 text-lg", turn.role === 'user' ? 'bg-primary/90 text-primary-foreground rounded-br-none' : 'bg-muted rounded-bl-none')}>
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
                                <div className="max-w-xl rounded-2xl p-4 text-lg bg-muted rounded-bl-none flex items-center">
                                    <LoaderCircle className="animate-spin h-5 w-5 text-muted-foreground" />
                                </div>
                            </div>
                        )}
                        <div ref={conversationEndRef} />
                    </CardContent>
                    <CardFooter className="pt-6 border-t flex-col items-stretch gap-4">
                         <Textarea
                            value={reflectionText}
                            onChange={handleTextChange}
                            placeholder="Continue your thoughts here..."
                            className="w-full min-h-[100px] text-lg bg-background/50"
                            rows={3}
                            disabled={isLoading}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter' && !e.shiftKey) {
                                    e.preventDefault();
                                    handleFollowUpSubmit();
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
                                    End &amp; Start New
                                </Button>
                                <Button size="lg" onClick={handleFollowUpSubmit} disabled={isLoading || reflectionText.trim().length === 0} className="bg-primary text-primary-foreground hover:bg-primary/90">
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

    

    