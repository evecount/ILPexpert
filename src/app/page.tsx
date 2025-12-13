
"use client";

import Header from '@/components/layout/Header';
import LiveDateTime from '@/components/home/LiveDateTime';
import PsalmSelector from '@/components/home/PsalmSelector';

export default function Home() {
  return (
    <>
      <Header />
      <main className="container mx-auto px-4 py-8 md:py-16 flex flex-col items-center justify-center flex-grow gap-8">
        <div className="w-full max-w-3xl mx-auto bg-card p-8 md:p-12 rounded-2xl shadow-xl border">
            <div className="relative z-10 max-w-4xl mx-auto text-center">
              <LiveDateTime />
              <h2 className="font-headline text-4xl md:text-5xl font-bold mb-2 text-primary">
                A Space for Daily Reflection
              </h2>
            </div>
            <div className="mt-8 w-full">
              <PsalmSelector />
            </div>
        </div>
      </main>
    </>
  );
}
