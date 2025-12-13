
'use client';

import { useState, useEffect } from 'react';
import { cn } from '@/lib/utils';

const LiveDateTime = () => {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    // Set the initial date on the client after hydration
    setNow(new Date());
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []); // Empty dependency array ensures this runs only on the client

  if (!now) {
    // Render a placeholder or nothing on the server and during initial client render
    return (
        <div className="font-headline text-center mb-4 text-xl h-[28px] text-foreground/80">
            &nbsp;
        </div>
    );
  }

  const dateString = now.toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const timeString = now.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  });

  return (
    <div className={cn("font-headline text-center mb-4 text-foreground/80")}>
      <div className="text-xl">
        {dateString} <span className="ml-2 opacity-80 text-lg">{timeString}</span>
      </div>
    </div>
  );
};

export default LiveDateTime;
