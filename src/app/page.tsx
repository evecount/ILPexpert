
"use client";

import Header from '@/components/layout/Header';
import LiveDateTime from '@/components/home/LiveDateTime';
import PassageSelector from '@/components/home/PassageSelector';
import { useUser } from '@/firebase';
import ReflectionHistory from '@/components/home/ReflectionHistory';
import Link from 'next/link';
import { Gift } from 'lucide-react';

export default function Home() {
  const { user, isUserLoading } = useUser();

  return (
    <>
      <Header />
      <main className="container mx-auto px-4 flex flex-col items-center flex-grow py-4 md:py-8 space-y-8">
        <div className="w-full max-w-3xl mx-auto bg-card/70 p-8 md:p-12 rounded-2xl shadow-xl border flex flex-col items-center text-center space-y-8 celestial-gradient">
            <LiveDateTime />
            <h2 className="font-calligraphy text-6xl md:text-7xl text-primary">
              Daily Reflection
            </h2>
            <PassageSelector />
             <div className="pt-4">
              <Link href="/gift" className="flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors">
                <Gift className="h-4 w-4" />
                <span>Gift a Verse to a Friend</span>
              </Link>
            </div>
        </div>

        {isUserLoading ? (
          <div />
        ) : user ? (
          <ReflectionHistory userId={user.uid} />
        ) : null}

      </main>
    </>
  );
}
