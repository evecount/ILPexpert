"use client";

import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';

const Snowflake = ({
  initialX,
  duration,
  delay,
  sway,
  size,
  rotation,
}: {
  initialX: number;
  duration: number;
  delay: number;
  sway: number;
  size: number;
  rotation: number;
}) => {
  return (
    <motion.div
      initial={{
        opacity: 0,
        x: initialX,
        y: '-10vh', // Start above the screen
        rotate: 0,
      }}
      animate={{
        opacity: [0, 1, 1, 0],
        y: '110vh', // Fall past the bottom
        x: [
          initialX,
          initialX + sway,
          initialX - sway,
          initialX + sway / 2,
          initialX,
        ],
        rotate: [0, rotation / 2, -rotation / 2, rotation, 0],
      }}
      transition={{
        duration: duration,
        delay: delay,
        ease: 'linear',
        repeat: Infinity,
        repeatDelay: 1,
        opacity: { times: [0, 0.1, 0.9, 1], duration: duration },
      }}
      style={{
        position: 'absolute',
        width: size,
        height: size,
        backgroundColor: 'rgba(255, 255, 255, 0.8)',
        borderRadius: '50%',
        willChange: 'transform, opacity',
      }}
    />
  );
};

export const Snowfall = ({ onComplete }: { onComplete: () => void }) => {
  const [flakes, setFlakes] = useState<React.ReactNode[]>([]);
  const numFlakes = 60;
  const animationDuration = 4; // seconds for the main selection event

  useEffect(() => {
    const screenWidth = window.innerWidth;
    const generatedFlakes = Array.from({ length: numFlakes }).map((_, i) => {
      const initialX = Math.random() * screenWidth;
      const duration = 5 + Math.random() * 5; // 5 to 10 seconds
      const delay = Math.random() * animationDuration;
      const sway = (Math.random() - 0.5) * 300; // More aggressive sway
      const size = 3 + Math.random() * 4;
      const rotation = Math.random() * 720;
      return (
        <Snowflake
          key={i}
          initialX={initialX}
          duration={duration}
          delay={delay}
          sway={sway}
          size={size}
          rotation={rotation}
        />
      );
    });
    setFlakes(generatedFlakes);

    const timeoutId = setTimeout(onComplete, animationDuration * 1000);

    return () => clearTimeout(timeoutId);
  }, [onComplete]);

  return (
    <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none z-20">
      {flakes}
    </div>
  );
};
