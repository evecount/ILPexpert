
"use client";

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { BookHeart } from 'lucide-react';

const CLICK_THRESHOLD = 7; // Number of clicks to trigger navigation
const TIME_LIMIT_MS = 2000; // Time limit between clicks in milliseconds

export default function Header() {
  const [clickCount, setClickCount] = useState(0);
  const [lastClickTime, setLastClickTime] = useState(0);
  const router = useRouter();

  const handleIconClick = () => {
    const now = Date.now();
    
    if (now - lastClickTime > TIME_LIMIT_MS) {
      // If the time since the last click is too long, reset the count
      setClickCount(1);
    } else {
      // Otherwise, increment the count
      const newCount = clickCount + 1;
      setClickCount(newCount);

      if (newCount >= CLICK_THRESHOLD) {
        // If the threshold is reached, navigate to the secret login page
        router.push('/login');
        setClickCount(0); // Reset for next time
      }
    }
    
    setLastClickTime(now);
  };

  return (
    <header className="py-4 px-4 md:px-6 sticky top-0 z-50 bg-background/30 backdrop-blur-md border-b border-white/10">
      <div className="container mx-auto flex items-center justify-center">
        <div className="flex items-center gap-3">
          <Link href="/" className="font-headline text-2xl font-bold tracking-wide">
            Psalm
          </Link>
          <div onClick={handleIconClick} className="cursor-pointer">
            <BookHeart className="h-10 w-10 text-primary" />
          </div>
          <Link href="/" className="font-headline text-2xl font-bold tracking-wide">
            Club
          </Link>
        </div>
      </div>
    </header>
  );
}
