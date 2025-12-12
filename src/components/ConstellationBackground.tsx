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
    let constellations: number[][] = [];

    const numStars = Math.floor((width * height) / 8000);
    const connectionRadius = Math.min(width, height) * 0.15;


    function createStars() {
        stars = [];
        for (let i = 0; i < numStars; i++) {
            stars.push({
                x: Math.random() * width,
                y: Math.random() * height,
                radius: Math.random() * 1.5 + 0.5,
                alpha: Math.random() * 0.5 + 0.2,
                dAlpha: Math.random() * 0.01 - 0.005,
            });
        }
    }

    function createConstellations() {
        const tempStars = [...stars];
        const newConstellations = [];

        // Simple algorithm to form a few constellations
        for(let i = 0; i < 3; i++) {
            if (tempStars.length < 3) break;
            const startNodeIndex = Math.floor(Math.random() * tempStars.length);
            const startNode = tempStars.splice(startNodeIndex, 1)[0];
            
            if (!startNode) continue;
            
            const constellation = [stars.indexOf(startNode)];
            let currentNode = startNode;

            for(let j = 0; j < Math.floor(Math.random() * 4) + 2; j++) { // 3-6 stars per constellation
                let closestNodeIndex = -1;
                let minDistance = Infinity;

                tempStars.forEach((star, index) => {
                    const distance = Math.hypot(currentNode.x - star.x, currentNode.y - star.y);
                    if (distance > 0 && distance < minDistance && distance < connectionRadius * 2) {
                        minDistance = distance;
                        closestNodeIndex = index;
                    }
                });
                
                if (closestNodeIndex !== -1) {
                    const nextNode = tempStars.splice(closestNodeIndex, 1)[0];
                    if (nextNode) {
                        constellation.push(stars.indexOf(nextNode));
                        currentNode = nextNode;
                    }
                } else {
                    break;
                }
            }
            if(constellation.length > 2) {
                newConstellations.push(constellation);
            }
        }
        constellations = newConstellations;
    }

    function draw() {
      if (!ctx) return;
      ctx.clearRect(0, 0, width, height);

      // Draw stars and update alpha for twinkling
      stars.forEach(star => {
        ctx.beginPath();
        ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${star.alpha})`;
        ctx.fill();

        star.alpha += star.dAlpha;
        if (star.alpha <= 0.1 || star.alpha >= 1) {
          star.dAlpha *= -1;
        }
      });

      // Draw constellations
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
      ctx.lineWidth = 0.5;
      constellations.forEach(constellation => {
        for(let i = 0; i < constellation.length - 1; i++) {
            const startStar = stars[constellation[i]];
            const endStar = stars[constellation[i+1]];
            if (startStar && endStar) {
                ctx.beginPath();
                ctx.moveTo(startStar.x, startStar.y);
                ctx.lineTo(endStar.x, endStar.y);
                ctx.stroke();
            }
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
        createConstellations();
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
      className="fixed top-0 left-0 w-full h-full z-[-2]"
      style={{ pointerEvents: 'none' }}
    />
  );
};

export default ConstellationBackground;
