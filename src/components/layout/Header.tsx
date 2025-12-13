
"use client";

import { useState }from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { BookHeart, LogOut } from 'lucide-react';
import { useUser, useAuth } from '@/firebase';
import { signOut } from 'firebase/auth';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';

const CLICK_THRESHOLD = 7; // Number of clicks to trigger navigation
const TIME_LIMIT_MS = 2000; // Time limit between clicks in milliseconds

export default function Header() {
  const [clickCount, setClickCount] = useState(0);
  const [lastClickTime, setLastClickTime] = useState(0);
  const router = useRouter();
  const { user } = useUser();
  const auth = useAuth();
  const { toast } = useToast();

  const handleSignOut = async () => {
    try {
      await signOut(auth);
      toast({
        title: "Signed Out",
        description: "You have been successfully signed out.",
      });
      router.push('/');
    } catch (error) {
      console.error("Sign out error", error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to sign out. Please try again.",
      });
    }
  };

  const handleSecretClick = () => {
    const now = Date.now();
    let currentClickCount = clickCount;
    
    if (now - lastClickTime > TIME_LIMIT_MS) {
      // If the time since the last click is too long, reset the count
      currentClickCount = 1;
    } else {
      // Otherwise, increment the count
      currentClickCount += 1;
    }
    
    setClickCount(currentClickCount);
    setLastClickTime(now);

    if (currentClickCount >= CLICK_THRESHOLD) {
      if (user) {
        // If user is logged in, sign them out
        handleSignOut();
      } else {
        // If user is logged out, navigate to login
        router.push('/login');
      }
      // Reset count after action
      setClickCount(0);
    }
  };

  return (
    <header className="py-4 px-4 md:px-6 sticky top-0 z-50 bg-background/30 backdrop-blur-md border-b border-white/10">
      <div className="container mx-auto flex items-center justify-between">
        <div className="w-24" /> 
        <div className="flex items-center gap-3">
          <div onClick={handleSecretClick} className="cursor-pointer font-headline text-2xl font-bold tracking-wide">
            Psalm
          </div>
          <Link href="/">
            <BookHeart className="h-10 w-10 text-primary" />
          </Link>
          <div onClick={handleSecretClick} className="cursor-pointer font-headline text-2xl font-bold tracking-wide">
            Club
          </div>
        </div>

        <div className="w-24 flex justify-end">
          {user && (
             <Button variant="ghost" size="icon" onClick={handleSignOut} aria-label="Sign out">
                <LogOut className="h-6 w-6" />
            </Button>
          )}
        </div>
      </div>
    </header>
  );
}
