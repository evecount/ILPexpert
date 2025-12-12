
"use client";

import { useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useUser, useFirestore, useDoc, useMemoFirebase } from '@/firebase';
import { doc, Timestamp } from 'firebase/firestore';
import Header from '@/components/layout/Header';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { LoaderCircle, ArrowLeft, Printer, Copy } from 'lucide-react';
import { format } from 'date-fns';
import { useToast } from '@/hooks/use-toast';
import Link from 'next/link';

type ReadingSubmission = {
    report: string;
    submittedAt: Timestamp;
    readingFocus: string;
    hand: 'Left' | 'Right';
};

const parseMarkdown = (markdown: string) => {
    if (!markdown) return '';
    return markdown
        .replace(/^### (.*$)/gim, '<h3 class="text-2xl font-bold mt-6 mb-3 text-primary/90">$1</h3>')
        .replace(/^## (.*$)/gim, '<h2 class="text-3xl font-bold mt-8 mb-4">$1</h2>')
        .replace(/\*\*(.*?)\*\*/gim, '<strong class="text-accent">$1</strong>')
        .replace(/\*(.*?)\*/gim, '<em>$1</em>')
        .replace(/\n/g, '<br />');
};

export default function SavedReadingPage() {
    const { user, isUserLoading } = useUser();
    const firestore = useFirestore();
    const router = useRouter();
    const params = useParams();
    const { readingId } = params;
    const { toast } = useToast();

    const readingRef = useMemoFirebase(() => {
        if (!firestore || !user?.uid || !readingId) return null;
        return doc(firestore, 'users', user.uid, 'readings', readingId as string);
    }, [firestore, user?.uid, readingId]);

    const { data: reading, isLoading: isReadingLoading } = useDoc<ReadingSubmission>(readingRef);

    useEffect(() => {
        if (!isUserLoading && !user) {
            router.push('/login');
        }
    }, [isUserLoading, user, router]);

    if (isUserLoading || isReadingLoading) {
        return (
            <div className="flex flex-col min-h-screen">
                <Header />
                <main className="container mx-auto px-4 py-8 md:py-12 flex-grow">
                    <div className="max-w-4xl mx-auto space-y-8">
                        <Skeleton className="h-12 w-1/2" />
                        <Skeleton className="h-8 w-1/3" />
                        <Card>
                            <CardContent className="p-8 space-y-6">
                                <Skeleton className="h-8 w-full" />
                                <Skeleton className="h-40 w-full" />
                                <Skeleton className="h-8 w-full" />
                                <Skeleton className="h-64 w-full" />
                            </CardContent>
                        </Card>
                    </div>
                </main>
            </div>
        );
    }
    
    if (!reading) {
        return (
             <div className="flex flex-col min-h-screen">
                <Header />
                <main className="container mx-auto px-4 py-8 md:py-12 flex-grow flex items-center justify-center">
                    <Card className="text-center p-8">
                        <CardTitle className="font-headline text-3xl">Reading Not Found</CardTitle>
                        <CardDescription className="mt-2 text-lg">This chapter of your story seems to be missing.</CardDescription>
                        <Button asChild className="mt-6">
                            <Link href="/dashboard">
                                <ArrowLeft className="mr-2 h-4 w-4" /> Go Back to Dashboard
                            </Link>
                        </Button>
                    </Card>
                </main>
            </div>
        );
    }

    const handlePrint = () => window.print();

    const handleCopy = () => {
        if (reading.report) {
            const plainText = reading.report.replace(/<br \/>/g, '\n').replace(/<[^>]+>/g, '');
            navigator.clipboard.writeText(plainText);
            toast({
                title: "Copied to Clipboard",
                description: "Your reading has been copied as plain text.",
            });
        }
    }
    
    const displayDate = reading.submittedAt ? format(reading.submittedAt.toDate(), 'MMMM d, yyyy, h:mm a') : 'Date not available';
    const processedReport = parseMarkdown(reading.report);

    return (
        <div className="flex flex-col min-h-screen">
            <Header />
            <main className="container mx-auto px-4 py-8 md:py-12 flex-grow">
                <div className="max-w-4xl mx-auto space-y-8">
                     <div className="mb-4">
                        <Button variant="outline" asChild>
                            <Link href="/dashboard">
                                <ArrowLeft className="mr-2 h-4 w-4" /> Back to Dashboard
                            </Link>
                        </Button>
                    </div>
                    <Card className="bg-card/70 backdrop-blur-sm">
                        <CardHeader className="text-center pb-4">
                            <CardTitle className="font-headline text-5xl text-foreground">
                                A Reading from Your Past
                            </CardTitle>
                            <CardDescription className="text-xl text-muted-foreground pt-2">
                                For {reading.readingFocus}, read on {displayDate}
                            </CardDescription>
                        </CardHeader>
                        
                        <CardContent>
                            <div className="prose prose-xl dark:prose-invert max-w-none prose-headings:font-headline prose-headings:text-accent prose-strong:text-accent text-lg text-foreground/80 leading-relaxed px-4 sm:px-8"
                                dangerouslySetInnerHTML={{ __html: processedReport }} />
                        </CardContent>

                        <CardContent className="flex-col sm:flex-row gap-4 justify-center flex mt-8">
                            <Button onClick={handleCopy} variant="outline" className="bg-transparent text-foreground hover:bg-white/10 hover:text-foreground">
                                <Copy className="mr-2 h-4 w-4" /> Copy Report
                            </Button>
                            <Button onClick={handlePrint} variant="outline" className="bg-transparent text-foreground hover:bg-white/10 hover:text-foreground">
                                <Printer className="mr-2 h-4 w-4" /> Print / Save PDF
                            </Button>
                        </CardContent>
                    </Card>
                </div>
            </main>
        </div>
    );
}
