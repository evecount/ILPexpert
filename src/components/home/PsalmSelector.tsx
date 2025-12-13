
"use client";

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import ReflectionInput from './ReflectionInput';
import { BookHeart } from 'lucide-react';
import { Button } from '@/components/ui/button';

const psalms = [
    {
        id: 'psalm-23',
        title: 'Psalm 23',
        verse: 'The Lord is my shepherd; I shall not want. He makes me lie down in green pastures...',
        fullText: 'The Lord is my shepherd; I shall not want. He makes me to lie down in green pastures: he leads me beside the still waters. He restores my soul: he leads me in the paths of righteousness for his name\'s sake. Yea, though I walk through the valley of the shadow of death, I will fear no evil: for you are with me; your rod and your staff they comfort me. You prepare a table before me in the presence of my enemies: you anoint my head with oil; my cup runs over. Surely goodness and mercy shall follow me all the days of my life: and I will dwell in the house of the Lord for ever.',
    },
    {
        id: 'psalm-91',
        title: 'Psalm 91',
        verse: 'Whoever dwells in the shelter of the Most High will rest in the shadow of the Almighty...',
        fullText: 'Whoever dwells in the shelter of the Most High will rest in the shadow of the Almighty. I will say of the Lord, “He is my refuge and my fortress, my God, in whom I trust.” Surely he will save you from the fowler’s snare and from the deadly pestilence. He will cover you with his feathers, and under his wings you will find refuge; his faithfulness will be your shield and rampart. You will not fear the terror of night, nor the arrow that flies by day, nor the pestilence that stalks in the darkness, nor the plague that destroys at midday. A thousand may fall at your side, ten thousand at your right hand, but it will not come near you. You will only observe with your eyes and see the punishment of the wicked. If you say, “The Lord is my refuge,” and you make the Most High your dwelling, no harm will overtake you, no disaster will come near your tent. For he will command his angels concerning you to guard you in all your ways; they will lift you up in their hands, so that you will not strike your foot against a stone. You will tread on the lion and the cobra; you will trample the great lion and the serpent. “Because he loves me,” says the Lord, “I will rescue him; I will protect him, for he acknowledges my name. He will call on me, and I will answer him; I will be with him in trouble, I will deliver him and honor him. With long life I will satisfy him and show him my salvation.”',
    },
    {
        id: 'psalm-46',
        title: 'Psalm 46',
        verse: 'God is our refuge and strength, an ever-present help in trouble. Therefore we will not fear...',
        fullText: 'God is our refuge and strength, an ever-present help in trouble. Therefore we will not fear, though the earth give way and ahe mountains fall into the heart of the sea, though its waters roar and foam and the mountains quake with their surging. There is a river whose streams make glad the city of God, the holy place where the Most High dwells. God is within her, she will not fall; God will help her at break of day. Nations are in uproar, kingdoms fall; he lifts his voice, the earth melts. The Lord Almighty is with us; the God ofJacob is our fortress. Come and see what the Lord has done, the desolations he has brought on the earth. He makes wars cease to the aends of the earth. He breaks the bow and shatters the spear; he burns the shields with fire. He says, “Be still, and know that I am God; I will be exalted among the nations, I will be exalted in the earth.” The Lord Almighty is with us; the God of Jacob is our fortress.',
    },
];

type Psalm = typeof psalms[0];

export default function PsalmSelector() {
    const [selectedPsalm, setSelectedPsalm] = useState<Psalm | null>(null);
    const [tumblingIndex, setTumblingIndex] = useState(0);
    const [isTumbling, setIsTumbling] = useState(false);
    const [psalmFound, setPsalmFound] = useState(false);
    const spinInterval = useRef<NodeJS.Timeout | null>(null);

    const startTumble = () => {
        setIsTumbling(true);
        setPsalmFound(false);
        spinInterval.current = setInterval(() => {
            setTumblingIndex(prevIndex => (prevIndex + 1) % psalms.length);
        }, 100); // Change number every 100ms
    };

    const stopTumble = () => {
        setIsTumbling(false);
        if (spinInterval.current) {
            clearInterval(spinInterval.current);
            spinInterval.current = null;
        }
        setPsalmFound(true);
    };

    const handleSelectPsalm = () => {
        setSelectedPsalm(psalms[tumblingIndex]);
    };

    // Cleanup interval on unmount
    useEffect(() => {
        return () => {
            if (spinInterval.current) {
                clearInterval(spinInterval.current);
            }
        };
    }, []);

    if (selectedPsalm) {
         return (
            <motion.div
                key="reflection-input"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="space-y-6 w-full"
            >
                 <Card className="bg-transparent border-0 shadow-none max-w-3xl mx-auto">
                    <CardHeader>
                        <div className="space-y-1">
                            <CardTitle className="font-headline text-2xl flex items-center gap-3">
                                <BookHeart className="w-7 h-7 text-primary shrink-0" />
                                {selectedPsalm.title}
                            </CardTitle>
                        </div>
                    </CardHeader>
                </Card>
                <ReflectionInput selectedPsalm={selectedPsalm} />
            </motion.div>
        )
    }

    return (
        <AnimatePresence mode="wait">
            <motion.div
                key="psalm-selection"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="w-full flex flex-col items-center space-y-8"
            >
                <Card className="bg-transparent border-0 shadow-none text-center max-w-md w-full">
                    <CardHeader className="p-0">
                        <CardTitle className="font-headline text-3xl">Choose a Psalm for Today</CardTitle>
                    </CardHeader>
                </Card>
                
                <div className="h-48 w-48 flex items-center justify-center">
                    <AnimatePresence mode="wait">
                        {!psalmFound ? (
                             <motion.div key="find-button" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                                <Button
                                  onMouseDown={startTumble}
                                  onMouseUp={stopTumble}
                                  onMouseLeave={stopTumble} // Stop if mouse leaves button area
                                  onTouchStart={(e) => { e.preventDefault(); startTumble(); }}
                                  onTouchEnd={(e) => { e.preventDefault(); stopTumble(); }}
                                  className="rounded-full h-48 w-48 text-3xl font-headline bg-primary/80 hover:bg-primary shadow-lg flex-col"
                                >
                                    <AnimatePresence mode="wait">
                                        <motion.div
                                            key={tumblingIndex}
                                            initial={{ opacity: 0, y: -10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={{ opacity: 0, y: 10 }}
                                            transition={{ duration: 0.05 }}
                                            className="w-full text-center"
                                        >
                                            {isTumbling ? psalms[tumblingIndex].title : "Hold to Find"}
                                        </motion.div>
                                    </AnimatePresence>
                                </Button>
                            </motion.div>
                        ) : (
                            <motion.div 
                                key="select-button" 
                                initial={{ opacity: 0, scale: 0.8 }} 
                                animate={{ opacity: 1, scale: 1 }} 
                                exit={{ opacity: 0, scale: 0.8 }}
                                className="flex flex-col items-center gap-4"
                            >
                                <motion.div 
                                    className="font-headline text-5xl text-primary"
                                    initial={{ scale: 1}}
                                    animate={{ scale: [1, 1.1, 1]}}
                                    transition={{ duration: 0.5, ease: "easeInOut" }}
                                >
                                    {psalms[tumblingIndex].title}
                                </motion.div>
                                <Button onClick={handleSelectPsalm} size="lg" className="text-lg">
                                    Select this Psalm
                                </Button>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </motion.div>
        </AnimatePresence>
    );
}
