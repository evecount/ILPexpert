
"use client";

import { useState } from 'react';
import { useFirebase, useMemoFirebase, useCollection } from '@/firebase';
import { collection, query, orderBy, Timestamp } from 'firebase/firestore';
import type { ReflectionSubmission } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { BookOpenText, LoaderCircle, AlertTriangle } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import GeminiIcon from '../ui/gemini-icon';

interface ReflectionHistoryProps {
    userId: string;
}

const formatDate = (timestamp: Timestamp | Date | undefined): string => {
    if (!timestamp) return '';
    const date = timestamp instanceof Timestamp ? timestamp.toDate() : timestamp;
    return format(date, "MMMM d, yyyy");
};

export default function ReflectionHistory({ userId }: ReflectionHistoryProps) {
    const { firestore } = useFirebase();

    const reflectionsQuery = useMemoFirebase(() => {
        if (!firestore || !userId) return null;
        return query(
            collection(firestore, `users/${userId}/reflections`),
            orderBy('createdAt', 'desc')
        );
    }, [firestore, userId]);

    const { data: reflections, isLoading, error } = useCollection<ReflectionSubmission>(reflectionsQuery);

    if (isLoading) {
        return (
            <div className="w-full max-w-3xl mx-auto flex justify-center items-center p-8">
                <LoaderCircle className="w-8 h-8 animate-spin text-primary" />
            </div>
        );
    }

    if (error) {
        console.error("Error fetching reflections:", error);
         return (
             <div className="w-full max-w-3xl mx-auto">
                <Card className="bg-destructive/10 border-destructive border-dashed">
                    <CardHeader className="items-center text-center">
                        <AlertTriangle className="w-12 h-12 text-destructive" />
                        <CardTitle className="font-headline text-2xl text-destructive-foreground">Could Not Load History</CardTitle>
                        <CardDescription className="text-lg text-destructive-foreground/80">
                            There was a permission error fetching your reflections. This usually means the Firestore security rules have not been deployed correctly.
                        </CardDescription>
                    </CardHeader>
                </Card>
            </div>
        );
    }

    if (!reflections || reflections.length === 0) {
        return (
             <div className="w-full max-w-3xl mx-auto">
                <Card className="bg-card/70 border-dashed">
                    <CardHeader className="items-center text-center">
                        <BookOpenText className="w-12 h-12 text-muted-foreground" />
                        <CardTitle className="font-headline text-2xl">No Saved Reflections Yet</CardTitle>
                        <CardDescription className="text-lg">
                            Your saved reflections will appear here once you complete one while signed in.
                        </CardDescription>
                    </CardHeader>
                </Card>
            </div>
        );
    }

    return (
        <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="w-full max-w-3xl mx-auto"
        >
            <Card className="bg-card/70 backdrop-blur-sm border-border shadow-xl">
                <CardHeader>
                    <CardTitle className="font-headline text-3xl">Your Reflection History</CardTitle>
                    <CardDescription className="text-lg">A record of your past moments of reflection.</CardDescription>
                </CardHeader>
                <CardContent>
                    <Accordion type="single" collapsible className="w-full">
                        {reflections.map((reflection) => (
                            <AccordionItem value={reflection.id} key={reflection.id}>
                                <AccordionTrigger className="text-xl">
                                    <div className="flex flex-col sm:flex-row justify-between w-full pr-4 text-left">
                                      <span className="font-semibold">{reflection.passageTitle}</span>
                                      <span className="text-muted-foreground text-base sm:text-xl">
                                          {formatDate(reflection.createdAt as unknown as Timestamp)}
                                      </span>
                                    </div>
                                </AccordionTrigger>
                                <AccordionContent className="space-y-4 p-4">
                                    <div>
                                        <h4 className="font-bold text-primary text-lg">Scripture</h4>
                                        <blockquote className="border-l-4 border-primary pl-4 italic text-base">
                                            {reflection.passageText}
                                        </blockquote>
                                    </div>
                                    <div className="space-y-4">
                                      <h4 className="font-bold text-primary text-lg">Your Conversation</h4>
                                      {reflection.conversationHistory && reflection.conversationHistory.map((turn, index) => (
                                          <div key={index} className={cn("flex items-start gap-3", turn.role === 'user' ? 'justify-end' : 'justify-start')}>
                                              {turn.role === 'model' && <GeminiIcon className="h-6 w-6 text-primary shrink-0 mt-1" />}
                                              <div className={cn("max-w-xl rounded-2xl p-3 text-base", turn.role === 'user' ? 'bg-primary/90 text-primary-foreground rounded-br-none' : 'bg-muted rounded-bl-none')}>
                                                  {turn.content}
                                              </div>
                                          </div>
                                      ))}
                                    </div>
                                </AccordionContent>
                            </AccordionItem>
                        ))}
                    </Accordion>
                </CardContent>
            </Card>
        </motion.div>
    );
}
