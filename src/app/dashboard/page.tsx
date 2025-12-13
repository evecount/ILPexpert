
"use client";

import { useUser, useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { collection, query, orderBy, Timestamp } from 'firebase/firestore';
import Header from '@/components/layout/Header';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { LoaderCircle, Hand, History, PlusCircle } from 'lucide-react';
import Link from 'next/link';
import { format } from 'date-fns';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

type ReadingStub = {
    id: string;
    readingFocus: string;
    submittedAt: Timestamp;
    hand: 'Left' | 'Right';
};

const ReadingHistoryItem = ({ reading }: { reading: ReadingStub }) => {
    const displayDate = reading.submittedAt ? format(reading.submittedAt.toDate(), 'MMMM d, yyyy') : 'Date unknown';
    return (
        <Link href={`/reading/${reading.id}`} className="block hover:bg-muted/50 rounded-lg p-4 transition-colors">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <Hand className="h-6 w-6 text-primary" />
                    <div>
                        <p className="font-semibold text-lg">{reading.readingFocus}</p>
                        <p className="text-sm text-muted-foreground">{displayDate} ({reading.hand} Hand)</p>
                    </div>
                </div>
                <Button variant="ghost" size="sm">View</Button>
            </div>
        </Link>
    );
};


export default function DashboardPage() {
    const router = useRouter();
    const { user, isUserLoading } = useUser();
    const firestore = useFirestore();

    useEffect(() => {
        if (!isUserLoading && !user) {
            router.push('/login');
        }
    }, [user, isUserLoading, router]);

    const readingsQuery = useMemoFirebase(() => {
        if (!firestore || !user?.uid) return null;
        return query(collection(firestore, 'users', user.uid, 'readings'), orderBy('submittedAt', 'desc'));
    }, [firestore, user?.uid]);

    const { data: readings, isLoading: areReadingsLoading } = useCollection<ReadingStub>(readingsQuery);

    if (isUserLoading || !user) {
        return (
            <div className="flex flex-col items-center justify-center min-h-screen">
                <LoaderCircle className="w-16 h-16 animate-spin text-primary" />
                <p className="mt-4 text-muted-foreground">Securing your session...</p>
            </div>
        );
    }

    return (
        <div className="flex flex-col min-h-screen">
            <Header />
            <main className="flex-grow container mx-auto px-4 py-8 md:py-16">
                <div className="max-w-4xl mx-auto">
                    <div className="flex items-center gap-4 mb-8">
                        <Avatar className="h-16 w-16">
                            <AvatarImage src={user.photoURL ?? undefined} alt={user.displayName ?? 'User'} />
                            <AvatarFallback>{user.displayName?.charAt(0) ?? 'U'}</AvatarFallback>
                        </Avatar>
                        <div>
                            <h1 className="text-3xl md:text-4xl font-bold font-headline">Welcome, {user.displayName ?? 'Mystic'}</h1>
                            <p className="text-lg text-muted-foreground">{user.email}</p>
                        </div>
                    </div>

                    <Card className="bg-card/70 backdrop-blur-sm">
                        <CardHeader className="flex flex-row items-center justify-between">
                            <div className="space-y-1.5">
                                <CardTitle className="font-headline text-3xl flex items-center gap-3">
                                    <History className="h-7 w-7" />
                                    Your Reading History
                                </CardTitle>
                                <CardDescription className="text-lg">
                                    A log of all your past journeys and insights.
                                </CardDescription>
                            </div>
                             <Button asChild>
                                <Link href="/">
                                    <PlusCircle className="mr-2 h-4 w-4" /> New Reading
                                </Link>
                            </Button>
                        </CardHeader>
                        <CardContent>
                            {areReadingsLoading ? (
                                <div className="space-y-4">
                                    <Skeleton className="h-16 w-full" />
                                    <Skeleton className="h-16 w-full" />
                                    <Skeleton className="h-16 w-full" />
                                </div>
                            ) : readings && readings.length > 0 ? (
                                <div className="divide-y divide-border">
                                    {readings.map((reading) => (
                                        <ReadingHistoryItem key={reading.id} reading={reading} />
                                    ))}
                                </div>
                            ) : (
                                <div className="text-center py-12 px-6 border-2 border-dashed rounded-lg">
                                    <h3 className="text-xl font-semibold text-foreground">No Readings Yet</h3>
                                    <p className="text-muted-foreground mt-2 mb-4">Your journey into self-discovery is just beginning. Start your first reading to see it here.</p>
                                    <Button asChild>
                                        <Link href="/">
                                            <Hand className="mr-2 h-4 w-4" /> Get Your First Reading
                                        </Link>
                                    </Button>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </div>
            </main>
        </div>
    );
}
