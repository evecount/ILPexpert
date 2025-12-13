
"use client";

import React, { useState, useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import ReflectionInput from './ReflectionInput';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

const passages = [
    {
        id: 'psalm-23',
        title: 'Psalm 23',
        book: 'Psalms',
        verse: 'The Lord is my shepherd; I shall not want. He makes me lie down in green pastures...',
        fullText: 'The Lord is my shepherd; I shall not want. He makes me to lie down in green pastures: he leads me beside the still waters. He restores my soul: he leads me in the paths of righteousness for his name\'s sake. Yea, though I walk through the valley of the shadow of death, I will fear no evil: for you are with me; your rod and your staff they comfort me. You prepare a table before me in the presence of my enemies: you anoint my head with oil; my cup runs over. Surely goodness and mercy shall follow me all the days of my life: and I will dwell in the house of the Lord for ever.',
    },
    {
        id: 'psalm-91',
        title: 'Psalm 91',
        book: 'Psalms',
        verse: 'Whoever dwells in the shelter of the Most High will rest in the shadow of the Almighty...',
        fullText: 'Whoever dwells in the shelter of the Most High will rest in the shadow of the Almighty. I will say of the Lord, “He is my refuge and my fortress, my God, in whom I trust.” Surely he will save you from the fowler’s snare and from the deadly pestilence. He will cover you with his feathers, and under his wings you will find refuge; his faithfulness will be your shield and rampart. You will not fear the terror of night, nor the arrow that flies by day, nor the pestilence that stalks in the darkness, nor the plague that destroys at midday. A thousand may fall at your side, ten thousand at your right hand, but it will not come near you. You will only observe with your eyes and see the punishment of the wicked. If you say, “The Lord is my refuge,” and you make the Most High your dwelling, no harm will overtake you, no disaster will come near your tent. For he will command his angels concerning you to guard you in all your ways; they will lift you up in their hands, so that you will not strike your foot against a stone. You will tread on the lion and the cobra; you will trample the great lion and the serpent. “Because he loves me,” says the Lord, “I will rescue him; I will protect him, for he acknowledges my name. He will call on me, and I will answer him; I will be with him in trouble, I will deliver him and honor him. With long life I will satisfy him and show him my salvation.”',
    },
    {
        id: 'psalm-46',
        title: 'Psalm 46',
        book: 'Psalms',
        verse: 'God is our refuge and strength, an ever-present help in trouble. Therefore we will not fear...',
        fullText: 'God is our refuge and strength, an ever-present help in trouble. Therefore we will not fear, though the earth give way and the mountains fall into the heart of the sea, though its waters roar and foam and the mountains quake with their surging. There is a river whose streams make glad the city of God, the holy place where the Most High dwells. God is within her, she will not fall; God will help her at break of day. Nations are in uproar, kingdoms fall; he lifts his voice, the earth melts. The Lord Almighty is with us; the God of Jacob is our fortress. Come and see what the Lord has done, the desolations he has brought on the earth. He makes wars cease to the ends of the earth. He breaks the bow and shatters the spear; he burns the shields with fire. He says, “Be still, and know that I am God; I will be exalted among the nations, I will be exalted in the earth.” The Lord Almighty is with us; the God of Jacob is our fortress.',
    },
    {
        id: 'isaiah-41-10',
        title: 'Isaiah 41:10',
        book: 'Isaiah',
        verse: 'So do not fear, for I am with you; do not be dismayed, for I am your God.',
        fullText: 'So do not fear, for I am with you; do not be dismayed, for I am your God. I will strengthen you and help you; I will uphold you with my righteous right hand.',
    },
    {
        id: 'matthew-11-28',
        title: 'Matthew 11:28-30',
        book: 'Matthew',
        verse: 'Come to me, all you who are weary and burdened, and I will give you rest.',
        fullText: 'Come to me, all you who are weary and burdened, and I will give you rest. Take my yoke upon you and learn from me, for I am gentle and humble in heart, and you will find rest for your souls. For my yoke is easy and my burden is light.',
    }
];

const bookNames = [...new Set(passages.map(p => p.book))];

type Passage = typeof passages[0];

export default function PassageSelector() {
    const [selectedPassage, setSelectedPassage] = useState<Passage | null>(null);
    const [tumblingIndex, setTumblingIndex] = useState(0);
    const [isTumbling, setIsTumbling] = useState(false);
    const spinInterval = useRef<NodeJS.Timeout | null>(null);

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
        
        const finalPassageIndex = Math.floor(Math.random() * passages.length);
        setSelectedPassage(passages[finalPassageIndex]);
    };

    useEffect(() => {
        return () => {
            if (spinInterval.current) {
                clearInterval(spinInterval.current);
            }
        };
    }, []);

    if (selectedPassage) {
         return (
            <motion.div
                key="reflection-input"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="space-y-6 w-full"
            >
                <ReflectionInput selectedPassage={selectedPassage} />
            </motion.div>
        )
    }

    const buttonContent = isTumbling 
        ? bookNames[tumblingIndex] 
        : "Hold to Find Passage";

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
                        <CardTitle className="font-headline text-3xl">Find Your Passage for Today</CardTitle>
                    </CardHeader>
                </Card>
                
                <div className="h-48 w-48 flex items-center justify-center">
                    <motion.button
                        onMouseDown={startTumble}
                        onMouseUp={stopTumble}
                        onMouseLeave={stopTumble}
                        onTouchStart={(e) => { e.preventDefault(); startTumble(); }}
                        onTouchEnd={(e) => { e.preventDefault(); stopTumble(); }}
                        className={cn(
                            "rounded-full h-48 w-48 text-3xl font-headline shadow-lg flex flex-col items-center justify-center transition-all duration-300",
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
                                className="w-full text-center"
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
