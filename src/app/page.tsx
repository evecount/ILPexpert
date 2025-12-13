
"use client";

import Header from '@/components/layout/Header';
import LiveDateTime from '@/components/home/LiveDateTime';
import PassageSelector from '@/components/home/PassageSelector';

export default function Home() {
  return (
    <>
      <Header />
      <main className="container mx-auto px-4 flex flex-col items-center justify-center flex-grow py-8 md:py-16">
        <div className="w-full max-w-3xl mx-auto bg-card p-8 md:p-12 rounded-2xl shadow-xl border flex flex-col items-center text-center space-y-8 celestial-gradient">
            <LiveDateTime />
            <h2 className="font-calligraphy text-6xl md:text-7xl text-primary">
              Daily Reflection
            </h2>
            <PassageSelector />
        </div>
      </main>
    </>
  );
}
