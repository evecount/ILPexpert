
"use client";

import Link from 'next/link';
import { BookHeart } from 'lucide-react';

export default function Header() {
  return (
    <header className="py-4 px-4 md:px-6 sticky top-0 z-50 bg-background/30 backdrop-blur-md border-b border-white/10">
      <div className="container mx-auto flex items-center justify-center">
        <Link href="/" className="flex items-center gap-3">
          <span className="font-headline text-2xl font-bold tracking-wide">
            Psalm
          </span>
          <BookHeart className="h-10 w-10 text-primary" />
          <span className="font-headline text-2xl font-bold tracking-wide">
            Club
          </span>
        </Link>
      </div>
    </header>
  );
}
