
"use client";

import Link from 'next/link';
import Logo from '@/components/Logo';

export default function Header() {
  return (
    <header className="py-4 px-4 md:px-6 border-b">
      <div className="container mx-auto flex items-center justify-between">
        <Link href="/" className="flex items-center gap-3">
          <Logo />
          <span className="font-headline text-2xl font-bold tracking-wide">
            Palm Reading Club
          </span>
        </Link>
      </div>
    </header>
  );
}
