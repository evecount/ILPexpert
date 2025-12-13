
"use client";

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useUser } from '@/firebase';
import Header from '@/components/layout/Header';
import ReflectionInput from '@/components/home/ReflectionInput';
import { GlowingCard } from '@/components/ui/glowing-card';
import { Card, CardHeader } from '@/components/ui/card';
import { LoaderCircle } from 'lucide-react';
import LiveDateTime from '@/components/home/LiveDateTime';

export default function Home() {
  const { user, isUserLoading } = useUser();
  const router = useRouter();

  useEffect(() => {
    if (!isUserLoading && user) {
      router.push('/dashboard');
    }
  }, [user, isUserLoading, router]);

  if (isUserLoading || user) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen">
        <LoaderCircle className="w-16 h-16 animate-spin text-primary" />
        <p className="mt-4 text-muted-foreground">Loading Your Space...</p>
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
                  A Space for Daily Reflection
                </h2>
                <h4 className="text-lg md:text-xl text-foreground/80 mt-2">
                  "Be still, and know that I am God." - Psalm 46:10
                </h4>
              </div>
              <div className="mt-8 w-full">
                <ReflectionInput />
              </div>
            </CardHeader>
          </Card>
        </GlowingCard>
      </div>
    </>
  );
}
