"use client";

import Link from 'next/link';
import Logo from '@/components/Logo';
import { useUser } from '@/firebase';
import { Button } from '@/components/ui/button';
import { User } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

export default function Header() {
  const { user, isUserLoading } = useUser();

  return (
    <header className="py-4 px-4 md:px-6 border-b">
      <div className="container mx-auto flex items-center justify-between">
        <Link href="/" className="flex items-center gap-3">
          <Logo />
          <span className="font-headline text-2xl font-bold tracking-wide">
            Palm Reading Club
          </span>
        </Link>

        <div className="flex items-center gap-4">
          {isUserLoading ? (
            <Skeleton className="h-10 w-10 rounded-full" />
          ) : (
            <Button variant="ghost" size="icon" asChild>
              <Link href="#">
                <User />
                <span className="sr-only">User Profile</span>
              </Link>
            </Button>
          )}
        </div>
      </div>
    </header>
  );
}
