
"use client";

import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';

// Single Petal Component
const Petal = ({ angle, distance, rotation, duration, delay }: { angle: number, distance: number, rotation: number, duration: number, delay: number }) => {
  const colors = [
    'rgba(255, 183, 197, 0.9)', // Light Pink
    'rgba(255, 223, 186, 0.9)', // Light Peach
    'rgba(221, 160, 221, 0.9)', // Plum
    'rgba(240, 230, 140, 0.9)', // Khaki
    'rgba(173, 216, 230, 0.9)', // Light Blue
  ];
  const color = colors[Math.floor(Math.random() * colors.length)];

  return (
    <motion.div
      initial={{
        opacity: 1,
        x: 0,
        y: 0,
        rotate: 0,
        scale: 1,
      }}
      animate={{
        opacity: 0,
        x: Math.cos(angle) * distance,
        y: Math.sin(angle) * distance,
        rotate: rotation,
        scale: 0.5,
      }}
      transition={{
        duration: duration,
        delay: delay,
        ease: 'easeOut',
      }}
      style={{
        position: 'absolute',
        width: 15,
        height: 25,
        backgroundColor: color,
        borderRadius: '50% 0 50% 0',
        transformOrigin: 'center',
      }}
    />
  );
};

// Explosion Container Component
export const FlowerPetalExplosion = ({ onComplete }: { onComplete: () => void }) => {
  const [petals, setPetals] = useState<React.ReactNode[]>([]);
  const numPetals = 50; // Increased for a fuller bouquet

  useEffect(() => {
    const generatedPetals = Array.from({ length: numPetals }).map((_, i) => {
      const angle = (i / numPetals) * 2 * Math.PI;
      const distance = 150 + Math.random() * 200; // Increased distance for wider spread
      const rotation = Math.random() * 720; // More rotation
      const duration = 2.5 + Math.random() * 1.5; // Slower, more varied duration
      const delay = Math.random() * 0.3;
      return <Petal key={i} angle={angle} distance={distance} rotation={rotation} duration={duration} delay={delay} />;
    });
    setPetals(generatedPetals);

    // Notify parent component that the animation is finished
    const longestDuration = 4.0 + 0.3; // Match the new max duration + delay
    const timeoutId = setTimeout(onComplete, longestDuration * 1000);
    
    return () => clearTimeout(timeoutId);
  }, [onComplete]);

  return (
    <div className="absolute z-50 flex items-center justify-center">
      {petals}
    </div>
  );
};
