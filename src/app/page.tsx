
"use client";

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useUser } from '@/firebase';
import Image from 'next/image';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import Header from '@/components/layout/Header';
import ImageUploader from '@/components/home/ImageUploader';
import { GlowingCard } from '@/components/ui/glowing-card';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Hand, Map, Route, LoaderCircle } from 'lucide-react';
import LiveDateTime from '@/components/home/LiveDateTime';

export default function Home() {
  const { user, isUserLoading } = useUser();
  const router = useRouter();

  // THIS LOGIC WAS FAULTY AND HAS BEEN REMOVED.
  // The home page should be accessible to all users to start a reading.
  // useEffect(() => {
  //   if (!isUserLoading && user && !user.isAnonymous) {
  //     router.push('/dashboard');
  //   }
  // }, [user, isUserLoading, router]);

  if (isUserLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen">
        <LoaderCircle className="w-16 h-16 animate-spin text-primary" />
        <p className="mt-4 text-muted-foreground">Loading Your Experience...</p>
      </div>
    );
  }

  return (
    <>
      <Header />
      <div className="container mx-auto px-4 py-8 md:py-16 flex flex-col items-center justify-center flex-grow gap-8">
        <GlowingCard className="w-full max-w-5xl">
          <Card className="relative text-center rounded-xl overflow-hidden p-8 bg-transparent border-0 shadow-xl">
            <CardHeader className="flex flex-col items-center text-center">
              <div className="relative z-10 max-w-3xl mx-auto">
                <LiveDateTime />
                <h2 className="font-headline text-4xl md:text-5xl font-bold mb-2">
                  Your Free Daily Palm Reading
                </h2>
                <h4 className="text-lg md:text-xl text-foreground/80 mt-2">
                  The answer is in your hands. A new destiny awaits every day.
                </h4>
              </div>
              <div className="mt-8 w-full">
                <ImageUploader />
              </div>
            </CardHeader>
          </Card>
        </GlowingCard>

      </div>
    </>
  );
}
