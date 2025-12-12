
'use client';

import React, { useRef, useEffect } from 'react';
import { cn } from '@/lib/utils';

interface ConstellationBackgroundProps extends React.HTMLAttributes<HTMLCanvasElement> {}

const ConstellationBackground: React.FC<ConstellationBackgroundProps> = ({ className, ...props }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const stars: { x: number; y: number; radius: number; alpha: number; dAlpha: number }[] = [];
    const numStars = Math.floor((width * height) / 6000);

    function createStars() {
      for (let i = 0; i < numStars; i++) {
        stars.push({
          x: Math.random() * width,
          y: Math.random() * height,
          radius: Math.random() * 1.5 + 0.5,
          alpha: Math.random() * 0.5 + 0.3,
          dAlpha: Math.random() * 0.01 - 0.005,
        });
      }
    }

    function draw() {
      if (!ctx) return;
      ctx.clearRect(0, 0, width, height);

      stars.forEach(star => {
        ctx.beginPath();
        ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${star.alpha})`;
        ctx.fill();

        star.alpha += star.dAlpha;
        if (star.alpha <= 0.1 || star.alpha >= 1) {
          star.dAlpha *= -1;
        }

        // Draw lines to nearby stars, with opacity tied to star alpha
        stars.forEach(otherStar => {
          const dist = Math.hypot(star.x - otherStar.x, star.y - otherStar.y);
          if (dist < 100) {
            ctx.beginPath();
            ctx.moveTo(star.x, star.y);
            ctx.lineTo(otherStar.x, otherStar.y);
            ctx.lineWidth = 0.5;
            const lineAlpha = Math.min(star.alpha, otherStar.alpha, (100 - dist) / 100) * 0.5;
            ctx.strokeStyle = `rgba(255, 255, 255, ${lineAlpha})`;
            ctx.stroke();
          }
        });
      });
    }

    let animationFrameId: number;

    function animate() {
      draw();
      animationFrameId = requestAnimationFrame(animate);
    }

    function init() {
        width = canvas!.width = window.innerWidth;
        height = canvas!.height = window.innerHeight;
        stars.length = 0; // Clear existing stars
        createStars();
        if (animationFrameId) {
            cancelAnimationFrame(animationFrameId);
        }
        animate();
    }

    const handleResize = () => {
        init();
    };

    window.addEventListener('resize', handleResize);
    init();

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className={cn("fixed top-0 left-0 w-full h-full z-[-1]", className)}
      style={{ pointerEvents: 'none' }}
      {...props}
    />
  );
};

export default ConstellationBackground;
