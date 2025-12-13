
"use client";

import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';

// Single Petal Component
const Petal = ({ initialX, duration, delay, sway }: { initialX: number, duration: number, delay: number, sway: number }) => {
  const colors = [
    'rgba(255, 183, 197, 0.9)', // Light Pink
    'rgba(255, 223, 186, 0.9)', // Light Peach
    'rgba(221, 160, 221, 0.9)', // Plum
    'rgba(240, 230, 140, 0.9)', // Khaki
    'rgba(173, 216, 230, 0.9)', // Light Blue
  ];
  const color = colors[Math.floor(Math.random() * colors.length)];
  const rotation = Math.random() * 360;

  return (
    <motion.div
      initial={{
        opacity: 0,
        x: initialX,
        y: '-10vh', // Start above the screen
        rotate: Math.random() * 180,
      }}
      animate={{
        opacity: [0, 1, 1, 0],
        y: '100vh', // Fall to the bottom
        x: [initialX, initialX + sway / 2, initialX - sway / 2, initialX + sway], // Gentle sway
        rotate: rotation,
      }}
      transition={{
        duration: duration,
        delay: delay,
        ease: 'linear',
        opacity: { times: [0, 0.1, 0.9, 1], duration: duration }
      }}
      style={{
        position: 'absolute',
        width: 15,
        height: 25,
        backgroundColor: color,
        borderRadius: '50% 0 50% 0',
        transformOrigin: 'center',
        willChange: 'transform, opacity',
      }}
    />
  );
};

// Container for the falling petals
export const FlowerPetalExplosion = ({ onComplete }: { onComplete: () => void }) => {
  const [petals, setPetals] = useState<React.ReactNode[]>([]);
  const numPetals = 40;
  const animationDuration = 5; // seconds for the entire effect

  useEffect(() => {
    const screenWidth = window.innerWidth;
    const generatedPetals = Array.from({ length: numPetals }).map((_, i) => {
      const initialX = Math.random() * screenWidth;
      const duration = 4 + Math.random() * 3; // 4 to 7 seconds
      const delay = Math.random() * animationDuration * 0.8; // Staggered start
      const sway = (Math.random() - 0.5) * 200; // Sway distance
      return <Petal key={i} initialX={initialX} duration={duration} delay={delay} sway={sway}/>;
    });
    setPetals(generatedPetals);

    const timeoutId = setTimeout(onComplete, animationDuration * 1000);
    
    return () => clearTimeout(timeoutId);
  }, [onComplete]);

  return (
    <div className="absolute inset-0 w-full h-full overflow-hidden pointer-events-none">
      {petals}
    </div>
  );
};
