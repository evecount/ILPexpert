
'use client';

import { useState, useEffect } from 'react';

const LiveDateTime = () => {
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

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
    <div className="font-display text-center mb-4 text-primary">
      <div className="text-xl">
        {dateString}
      </div>
      <div className="text-lg mt-2">
        {timeString}
      </div>
    </div>
  );
};

export default LiveDateTime;
