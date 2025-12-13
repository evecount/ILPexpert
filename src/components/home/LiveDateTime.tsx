
'use client';

import { useState, useEffect } from 'react';
import { cn } from '@/lib/utils';

const LiveDateTime = () => {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    // Set the initial date on the client after hydration
    setNow(new Date());
    // We only need to set it once, no need for an interval if we don't show time
  }, []); // Empty dependency array ensures this runs only on the client

  if (!now) {
    // Render a placeholder or nothing on the server and during initial client render
    return (
        <div className="font-serif text-center mb-4 text-lg h-[28px] text-foreground/80">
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

  return (
    <div className={cn("font-serif text-center mb-4 text-foreground/80")}>
      <div className="text-lg">
        {dateString}
      </div>
    </div>
  );
};

export default LiveDateTime;
