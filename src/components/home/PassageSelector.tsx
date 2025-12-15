
"use client";

import React, { useState, useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import ReflectionInput from './ReflectionInput';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { passages } from '@/lib/passages';

const bookNames = [...new Set(passages.map(p => p.book))];

type Passage = typeof passages[0];

// Fisher-Yates shuffle algorithm
const shuffleArray = (array: any[]) => {
  let currentIndex = array.length, randomIndex;
  while (currentIndex !== 0) {
    randomIndex = Math.floor(Math.random() * currentIndex);
    currentIndex--;
    [array[currentIndex], array[randomIndex]] = [array[randomIndex], array[currentIndex]];
  }
  return array;
};


export default function PassageSelector() {
    const [selectedPassage, setSelectedPassage] = useState<Passage | null>(null);
    const [tumblingIndex, setTumblingIndex] = useState(0);
    const [isTumbling, setIsTumbling] = useState(false);
    const spinInterval = useRef<NodeJS.Timeout | null>(null);
    const [finalPassageName, setFinalPassageName] = useState('Hold to Find Investment Topic');

    // State for shuffled passages
    const [shuffledPassages, setShuffledPassages] = useState<Passage[]>([]);
    const [currentPassageIndex, setCurrentPassageIndex] = useState(0);


    useEffect(() => {
        // Shuffle passages on initial client-side render only
        setShuffledPassages(shuffleArray([...passages]));
    }, []);

    const startTumble = () => {
        setIsTumbling(true);
        spinInterval.current = setInterval(() => {
            setTumblingIndex(prevIndex => (prevIndex + 1) % bookNames.length);
        }, 150); 
    };

    const stopTumble = () => {
        if (!isTumbling) return;
        setIsTumbling(false);
        if (spinInterval.current) {
            clearInterval(spinInterval.current);
            spinInterval.current = null;
        }
        
        // Determine the final passage and select it
        const finalPassage = shuffledPassages[currentPassageIndex];
        setSelectedPassage(finalPassage);

        // Move to the next index for the next spin
        const nextIndex = currentPassageIndex + 1;
        if (nextIndex >= shuffledPassages.length) {
            setCurrentPassageIndex(0);
            setShuffledPassages(shuffleArray([...passages])); // Reshuffle
        } else {
            setCurrentPassageIndex(nextIndex);
        }
    };

    useEffect(() => {
        return () => {
            if (spinInterval.current) {
                clearInterval(spinInterval.current);
            }
        };
    }, []);

    const handleReset = () => {
        setSelectedPassage(null);
        setFinalPassageName('Hold to Find Investment Topic');
    };


    if (selectedPassage) {
         return (
            <motion.div
                key="reflection-input"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="space-y-6 w-full"
            >
                <ReflectionInput 
                    selectedPassage={selectedPassage} 
                    onReset={handleReset} 
                />
            </motion.div>
        )
    }

    const buttonContent = isTumbling 
        ? bookNames[tumblingIndex] 
        : finalPassageName;

    return (
        <AnimatePresence mode="wait">
            <motion.div
                key="passage-selection"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="w-full flex flex-col items-center space-y-8"
            >
                <Card className="bg-transparent border-0 shadow-none text-center max-w-md w-full">
                    <CardHeader className="p-0">
                        <CardTitle className="font-headline text-3xl">Your Daily Highlight</CardTitle>
                    </CardHeader>
                </Card>
                
                <div className="h-52 w-52 flex items-center justify-center relative">
                    <motion.button
                        onMouseDown={startTumble}
                        onMouseUp={stopTumble}
                        onMouseLeave={stopTumble}
                        onTouchStart={(e) => { e.preventDefault(); startTumble(); }}
                        onTouchEnd={(e) => { e.preventDefault(); stopTumble(); }}
                        className={cn(
                            "rounded-full h-52 w-52 text-3xl font-headline shadow-lg flex flex-col items-center justify-center transition-all duration-300 z-10",
                            "bg-primary/80 hover:bg-primary text-primary-foreground"
                        )}
                        whileTap={{ scale: 1.05 }}
                    >
                        <AnimatePresence mode="wait">
                            <motion.div
                                key={buttonContent}
                                initial={{ opacity: 0, y: -10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: 10 }}
                                transition={{ duration: 0.1 }}
                                className="w-full text-center px-4"
                            >
                                {buttonContent}
                            </motion.div>
                        </AnimatePresence>
                    </motion.button>
                </div>
            </motion.div>
        </AnimatePresence>
    );
}

    
