"use client";

import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useUser, useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import Header from '@/components/layout/Header';
import { Skeleton } from '@/components/ui/skeleton';
import { Hand, ArrowRight, BookOpen, LoaderCircle } from 'lucide-react';
import { format } from 'date-fns';

type Reading = {
  id: string;
  readingFocus: string;
  submittedAt: {
    toDate: () => Date;
  };
  hand: 'Left' | 'Right';
};

function ReadingHistoryItem({ reading }: { reading: Reading }) {
  return (
    <Link href={`/reading/${reading.id}`} passHref>
      <Card className="hover:border-primary hover:shadow-lg transition-all cursor-pointer bg-card/70">
        <CardContent className="p-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <BookOpen className="h-6 w-6 text-accent" />
            <div>
              <p className="font-semibold">{reading.readingFocus}</p>
              <p className="text-sm text-muted-foreground">
                {reading.submittedAt ? format(reading.submittedAt.toDate(), 'MMMM d, yyyy, h:mm a') : 'Date not available'}
              </p>
            </div>
          </div>
          <ArrowRight className="h-5 w-5 text-muted-foreground" />
        </CardContent>
      </Card>
    </Link>
  );
}

export default function DashboardPage() {
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();
  const router = useRouter();

  const readingsQuery = useMemoFirebase(() => {
    if (!firestore || !user?.uid) return null;
    return collection(firestore, 'users', user.uid, 'readings');
  }, [firestore, user?.uid]);

  const { data: readings, isLoading: areReadingsLoading } = useCollection<Reading>(readingsQuery);

  if (isUserLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen">
        <LoaderCircle className="w-16 h-16 animate-spin text-primary" />
        <p className="mt-4 text-muted-foreground">Loading Your Dashboard...</p>
      </div>
    );
  }

  if (!user) {
    router.push('/login');
    return null;
  }

  const handleStartNewReading = () => {
    // Clear any potentially stale data from anonymous sessions
    localStorage.removeItem('palmImageUri');
    localStorage.removeItem('palmReadingFormData');
    localStorage.removeItem('fullReport');
    // Navigate to the home page to start the uploader flow
    router.push('/');
  }

  return (
    <>
      <Header />
      <main className="container mx-auto px-4 py-8 md:py-12 flex-grow">
        <div className="max-w-4xl mx-auto">
          <div className="mb-8">
            <h1 className="font-headline text-4xl md:text-5xl">Welcome Back, {user.email}</h1>
            <p className="text-lg text-muted-foreground mt-2">Your journey continues. What answers do you seek today?</p>
          </div>

          <Card className="mb-8 bg-primary/10 border-primary shadow-lg">
            <CardContent className="p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <Hand className="h-10 w-10 text-primary" />
                <div>
                  <h2 className="font-headline text-2xl">Start Your Free Daily Reading</h2>
                  <p className="text-muted-foreground">A new destiny awaits every day. See what's written in your hands.</p>
                </div>
              </div>
              <Button size="lg" onClick={handleStartNewReading} className="bg-accent hover:bg-accent/90 text-accent-foreground text-lg shadow-md">
                Get My Daily Read <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </CardContent>
          </Card>

          <div>
            <h3 className="font-headline text-3xl mb-4">Your Reading History</h3>
            {areReadingsLoading ? (
              <div className="space-y-4">
                <Skeleton className="h-20 w-full" />
                <Skeleton className="h-20 w-full" />
                <Skeleton className="h-20 w-full" />
              </div>
            ) : readings && readings.length > 0 ? (
              <div className="space-y-4">
                {readings.sort((a,b) => b.submittedAt.toDate().getTime() - a.submittedAt.toDate().getTime()).map((reading) => (
                  <ReadingHistoryItem key={reading.id} reading={reading} />
                ))}
              </div>
            ) : (
              <Card>
                <CardContent className="p-8 text-center">
                  <p className="text-muted-foreground">You have no past readings. Start your first one today!</p>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </main>
    </>
  );
}
