
"use client";

import Link from 'next/link';
import { BookHeart } from 'lucide-react';

export default function Header() {
  return (
    <header className="py-4 px-4 md:px-6 sticky top-0 z-50 glass-pane !rounded-none !rounded-b-xl !border-t-0 !border-x-0">
      <div className="container mx-auto flex items-center justify-between">
        <Link href="/" className="flex items-center gap-3">
          <BookHeart className="h-10 w-10 text-primary" />
          <span className="font-headline text-2xl font-bold tracking-wide">
            Psalm Reading Club
          </span>
        </Link>
      </div>
    </header>
  );
}
