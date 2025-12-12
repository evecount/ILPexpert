
'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';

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
    hour12: false,
  });

  return (
    <div className="font-display uppercase text-center mb-4">
      <h1 className="text-accent text-5xl md:text-7xl tracking-widest">
        {dateString}
      </h1>
      <motion.div
        className="text-accent text-3xl md:text-5xl tracking-[0.2em] mt-2"
        animate={{
          opacity: [1, 0.8, 1, 0.9, 1],
          filter: ['blur(0px)', 'blur(0.5px)', 'blur(0px)', 'blur(0.2px)', 'blur(0px)'],
        }}
        transition={{
          duration: 1.5,
          repeat: Infinity,
          repeatType: 'mirror',
          ease: 'easeInOut',
        }}
      >
        {timeString}
      </motion.div>
    </div>
  );
};

export default LiveDateTime;
