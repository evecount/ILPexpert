
'use client';

import React, { useRef, useEffect } from 'react';

const ConstellationBackground = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);
    
    let stars: { x: number; y: number; radius: number; alpha: number; dAlpha: number }[] = [];

    // Increase the number of stars for a denser "pixel" feel
    const numStars = Math.floor((width * height) / 4000);

    function createStars() {
        stars = [];
        for (let i = 0; i < numStars; i++) {
            stars.push({
                x: Math.random() * width,
                y: Math.random() * height,
                radius: Math.random() * 1.2, // Smaller stars for a "pixel" look
                alpha: Math.random() * 0.5 + 0.1, // Start with lower opacity
                dAlpha: Math.random() * 0.005 - 0.0025, // Slower twinkle
            });
        }
    }

    function draw() {
      if (!ctx) return;
      ctx.clearRect(0, 0, width, height);

      // Draw stars and update alpha for twinkling
      stars.forEach(star => {
        ctx.beginPath();
        ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
        // Use a low opacity to not overwhelm the nebula
        ctx.fillStyle = `rgba(255, 255, 255, ${star.alpha * 0.7})`; 
        ctx.fill();

        star.alpha += star.dAlpha;
        if (star.alpha <= 0.1 || star.alpha >= 0.8) { // Keep alpha in a subtle range
          star.dAlpha *= -1;
        }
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
      className="fixed top-0 left-0 w-full h-full z-[-1]" // Correct z-index to be on top of nebula
      style={{ pointerEvents: 'none' }}
    />
  );
};

export default ConstellationBackground;
