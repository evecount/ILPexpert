
'use client';

import { useState, useEffect } from 'react';
import { cn } from '@/lib/utils';

const LiveDateTime = () => {
  const [now, setNow] = useState<Date | null>(null);
  const colors = ['text-primary', 'text-accent'];
  const [colorIndex, setColorIndex] = useState(0);

  useEffect(() => {
    // Set the initial date on the client after hydration
    setNow(new Date());

    const timer = setInterval(() => setNow(new Date()), 1000);
    const colorTimer = setInterval(() => {
      setColorIndex(prevIndex => (prevIndex + 1) % colors.length);
    }, 5000); // Change color every 5 seconds

    return () => {
      clearInterval(timer);
      clearInterval(colorTimer);
    };
  }, []); // Empty dependency array ensures this runs only on the client

  if (!now) {
    // Render a placeholder or nothing on the server and during initial client render
    return (
        <div className="font-display text-center mb-4 text-xl h-[28px]">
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
    <div className={cn("font-display text-center mb-4 transition-colors duration-1000", colors[colorIndex])}>
      <div className="text-xl">
        {dateString} <span className="ml-2 opacity-80 text-lg">{timeString}</span>
      </div>
    </div>
  );
};

export default LiveDateTime;
