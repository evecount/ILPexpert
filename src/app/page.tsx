
"use client";

import Header from '@/components/layout/Header';
import LiveDateTime from '@/components/home/LiveDateTime';
import PassageSelector from '@/components/home/PassageSelector';
import { useUser } from '@/firebase';
import ReflectionHistory from '@/components/home/ReflectionHistory';

export default function Home() {
  const { user, isUserLoading } = useUser();

  return (
    <>
      <Header />
      <main className="container mx-auto px-4 flex flex-col items-center flex-grow py-4 md:py-8 space-y-8">
        <div className="w-full max-w-3xl mx-auto bg-card/70 p-8 md:p-12 rounded-2xl shadow-xl border flex flex-col items-center text-center space-y-8 celestial-gradient">
            <LiveDateTime />
            <h2 className="font-calligraphy text-6xl md:text-7xl text-primary">
              Your Daily Financial Brief
            </h2>
            <PassageSelector />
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
