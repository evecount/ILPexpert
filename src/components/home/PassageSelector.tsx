
"use client";

import React, { useState, useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import ReflectionInput from './ReflectionInput';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

const passages = [
    // Psalms
    {
        id: 'psalm-23',
        title: 'Psalm 23',
        book: 'Psalms',
        verse: 'The Lord is my shepherd; I shall not want.',
        fullText: 'The Lord is my shepherd; I shall not want. He makes me to lie down in green pastures: he leads me beside the still waters. He restores my soul: he leads me in the paths of righteousness for his name\'s sake. Yea, though I walk through the valley of the shadow of death, I will fear no evil: for you are with me; your rod and your staff they comfort me. You prepare a table before me in the presence of my enemies: you anoint my head with oil; my cup runs over. Surely goodness and mercy shall follow me all the days of my life: and I will dwell in the house of the Lord for ever.',
    },
    {
        id: 'psalm-91',
        title: 'Psalm 91',
        book: 'Psalms',
        verse: 'Whoever dwells in the shelter of the Most High will rest in the shadow of the Almighty.',
        fullText: 'Whoever dwells in the shelter of the Most High will rest in the shadow of the Almighty. I will say of the Lord, “He is my refuge and my fortress, my God, in whom I trust.” Surely he will save you from the fowler’s snare and from the deadly pestilence. He will cover you with his feathers, and under his wings you will find refuge; his faithfulness will be your shield and rampart. You will not fear the terror of night, nor the arrow that flies by day, nor the pestilence that stalks in the darkness, nor the plague that destroys at midday. A thousand may fall at your side, ten thousand at your right hand, but it will not come near you. You will only observe with your eyes and see the punishment of the wicked. If you say, “The Lord is my refuge,” and you make the Most High your dwelling, no harm will overtake you, no disaster will come near your tent. For he will command his angels concerning you to guard you in all your ways; they will lift you up in their hands, so that you will not strike your foot against a stone. You will tread on the lion and the cobra; you will trample the great lion and the serpent. “Because he loves me,” says the Lord, “I will rescue him; I will protect him, for he acknowledges my name. He will call on me, and I will answer him; I will be with him in trouble, I will deliver him and honor him. With long life I will satisfy him and show him my salvation.”',
    },
    {
        id: 'psalm-46',
        title: 'Psalm 46',
        book: 'Psalms',
        verse: 'God is our refuge and strength, an ever-present help in trouble.',
        fullText: 'God is our refuge and strength, an ever-present help in trouble. Therefore we will not fear, though the earth give way and the mountains fall into the heart of the sea, though its waters roar and foam and the mountains quake with their surging. There is a river whose streams make glad the city of God, the holy place where the Most High dwells. God is within her, she will not fall; God will help her at break of day. Nations are in uproar, kingdoms fall; he lifts his voice, the earth melts. The Lord Almighty is with us; the God of Jacob is our fortress. Come and see what the Lord has done, the desolations he has brought on the earth. He makes wars cease to the ends of the earth. He breaks the bow and shatters the spear; he burns the shields with fire. He says, “Be still, and know that I am God; I will be exalted among the nations, I will be exalted in the earth.” The Lord Almighty is with us; the God of Jacob is our fortress.',
    },
    {
        id: 'psalm-121',
        title: 'Psalm 121',
        book: 'Psalms',
        verse: 'I lift up my eyes to the mountains—where does my help come from? My help comes from the Lord, the Maker of heaven and earth.',
        fullText: 'I lift up my eyes to the mountains— where does my help come from? My help comes from the Lord, the Maker of heaven and earth. He will not let your foot slip— he who watches over you will not slumber; indeed, he who watches over Israel will neither slumber nor sleep. The Lord watches over you— the Lord is your shade at your right hand; the sun will not harm you by day, nor the moon by night. The Lord will keep you from all harm— he will watch over your life; the Lord will watch over your coming and going both now and forevermore.',
    },
     {
        id: 'psalm-139-14',
        title: 'Psalm 139:14',
        book: 'Psalms',
        verse: 'I praise you because I am fearfully and wonderfully made; your works are wonderful, I know that full well.',
        fullText: 'I praise you because I am fearfully and wonderfully made; your works are wonderful, I know that full well. My frame was not hidden from you when I was made in the secret place, when I was woven together in the depths of the earth.',
    },
    {
        id: 'psalm-19-1',
        title: 'Psalm 19:1',
        book: 'Psalms',
        verse: 'The heavens declare the glory of God; the skies proclaim the work of his hands.',
        fullText: 'The heavens declare the glory of God; the skies proclaim the work of his hands. Day after day they pour forth speech; night after night they reveal knowledge. They have no speech, they use no words; no sound is heard from them. Yet their voice goes out into all the earth, their words to the ends of the world.',
    },
    {
        id: 'psalm-37-4',
        title: 'Psalm 37:4',
        book: 'Psalms',
        verse: 'Take delight in the Lord, and he will give you the desires of your heart.',
        fullText: 'Take delight in the Lord, and he will give you the desires of your heart. Commit your way to the Lord; trust in him and he will do this: He will make your righteous reward shine like the dawn, your vindication like the noonday sun.',
    },
    {
        id: 'psalm-1-1',
        title: 'Psalm 1:1-3',
        book: 'Psalms',
        verse: 'Blessed is the one who does not walk in step with the wicked.',
        fullText: 'Blessed is the one who does not walk in step with the wicked or stand in the way that sinners take or sit in the company of mockers, but whose delight is in the law of the Lord, and who meditates on his law day and night. That person is like a tree planted by streams of water, which yields its fruit in season and whose leaf does not wither—whatever they do prospers.',
    },
    // Isaiah
    {
        id: 'isaiah-40-31',
        title: 'Isaiah 40:31',
        book: 'Isaiah',
        verse: 'But those who hope in the Lord will renew their strength. They will soar on wings like eagles.',
        fullText: 'But those who hope in the Lord will renew their strength. They will soar on wings like eagles; they will run and not grow weary, they will walk and not be faint.',
    },
    {
        id: 'isaiah-41-10',
        title: 'Isaiah 41:10',
        book: 'Isaiah',
        verse: 'So do not fear, for I am with you; do not be dismayed, for I am your God.',
        fullText: 'So do not fear, for I am with you; do not be dismayed, for I am your God. I will strengthen you and help you; I will uphold you with my righteous right hand.',
    },
    {
        id: 'isaiah-26-3',
        title: 'Isaiah 26:3',
        book: 'Isaiah',
        verse: 'You will keep in perfect peace those whose minds are steadfast, because they trust in you.',
        fullText: 'You will keep in perfect peace those whose minds are steadfast, because they trust in you. Trust in the Lord forever, for the Lord, the Lord himself, is the Rock eternal.',
    },
    {
        id: 'isaiah-43-2',
        title: 'Isaiah 43:2',
        book: 'Isaiah',
        verse: 'When you pass through the waters, I will be with you; and when you pass through the rivers, they will not sweep over you.',
        fullText: 'When you pass through the waters, I will be with you; and when you pass through the rivers, they will not sweep over you. When you walk through the fire, you will not be burned; the flames will not set you ablaze.',
    },
    // Matthew
    {
        id: 'matthew-11-28',
        title: 'Matthew 11:28-30',
        book: 'Matthew',
        verse: 'Come to me, all you who are weary and burdened, and I will give you rest.',
        fullText: 'Come to me, all you who are weary and burdened, and I will give you rest. Take my yoke upon you and learn from me, for I am gentle and humble in heart, and you will find rest for your souls. For my yoke is easy and my burden is light.',
    },
    {
        id: 'matthew-6-34',
        title: 'Matthew 6:34',
        book: 'Matthew',
        verse: 'Therefore do not worry about tomorrow, for tomorrow will worry about itself. Each day has enough trouble of its own.',
        fullText: 'Therefore do not worry about tomorrow, for tomorrow will worry about itself. Each day has enough trouble of its own.',
    },
    {
        id: 'matthew-7-7',
        title: 'Matthew 7:7',
        book: 'Matthew',
        verse: 'Ask and it will be given to you; seek and you will find; knock and the door will be opened to you.',
        fullText: 'Ask and it will be given to you; seek and you will find; knock and the door will be opened to you. For everyone who asks receives; the one who seeks finds; and to the one who knocks, the door will be opened.',
    },
    {
        id: 'matthew-5-16',
        title: 'Matthew 5:16',
        book: 'Matthew',
        verse: 'In the same way, let your light shine before others, that they may see your good deeds and glorify your Father in heaven.',
        fullText: 'In the same way, let your light shine before others, that they may see your good deeds and glorify your Father in heaven.',
    },
    // Proverbs
    {
        id: 'proverbs-3-5',
        title: 'Proverbs 3:5-6',
        book: 'Proverbs',
        verse: 'Trust in the Lord with all your heart and lean not on your own understanding.',
        fullText: 'Trust in the Lord with all your heart and lean not on your own understanding; in all your ways submit to him, and he will make your paths straight.',
    },
    {
        id: 'proverbs-4-23',
        title: 'Proverbs 4:23',
        book: 'Proverbs',
        verse: 'Above all else, guard your heart, for everything you do flows from it.',
        fullText: 'Above all else, guard your heart, for everything you do flows from it.',
    },
    {
        id: 'proverbs-16-9',
        title: 'Proverbs 16:9',
        book: 'Proverbs',
        verse: 'In their hearts humans plan their course, but the Lord establishes their steps.',
        fullText: 'In their hearts humans plan their course, but the Lord establishes their steps.',
    },
    {
        id: 'proverbs-18-10',
        title: 'Proverbs 18:10',
        book: 'Proverbs',
        verse: 'The name of the Lord is a fortified tower; the righteous run to it and are safe.',
        fullText: 'The name of the Lord is a fortified tower; the righteous run to it and are safe.',
    },
    // Philippians
    {
        id: 'philippians-4-13',
        title: 'Philippians 4:13',
        book: 'Philippians',
        verse: 'I can do all this through him who gives me strength.',
        fullText: 'I can do all this through him who gives me strength.',
    },
    {
        id: 'philippians-4-6',
        title: 'Philippians 4:6-7',
        book: 'Philippians',
        verse: 'Do not be anxious about anything, but in every situation, by prayer and petition, with thanksgiving, present your requests to God.',
        fullText: 'Do not be anxious about anything, but in every situation, by prayer and petition, with thanksgiving, present your requests to God. And the peace of God, which transcends all understanding, will guard your hearts and your minds in Christ Jesus.',
    },
    {
        id: 'philippians-1-6',
        title: 'Philippians 1:6',
        book: 'Philippians',
        verse: '...being confident of this, that he who began a good work in you will carry it on to completion until the day of Christ Jesus.',
        fullText: '...being confident of this, that he who began a good work in you will carry it on to completion until the day of Christ Jesus.',
    },
    {
        id: 'philippians-4-8',
        title: 'Philippians 4:8',
        book: 'Philippians',
        verse: 'Finally, brothers and sisters, whatever is true, whatever is noble, whatever is right, whatever is pure... think about such things.',
        fullText: 'Finally, brothers and sisters, whatever is true, whatever is noble, whatever is right, whatever is pure, whatever is lovely, whatever is admirable—if anything is excellent or praiseworthy—think about such things.',
    },
    // Jeremiah
    {
        id: 'jeremiah-29-11',
        title: 'Jeremiah 29:11',
        book: 'Jeremiah',
        verse: '"For I know the plans I have for you," declares the Lord, "plans to prosper you and not to harm you, plans to give you hope and a future."',
        fullText: '"For I know the plans I have for you," declares the Lord, "plans to prosper you and not to harm you, plans to give you hope and a future."',
    },
    {
        id: 'jeremiah-17-7',
        title: 'Jeremiah 17:7-8',
        book: 'Jeremiah',
        verse: 'But blessed is the one who trusts in the Lord, whose confidence is in him.',
        fullText: 'But blessed is the one who trusts in the Lord, whose confidence is in him. They will be like a tree planted by the water that sends out its roots by the stream. It does not fear when heat comes; its leaves are always green. It has no worries in a year of drought and never fails to bear fruit.',
    },
    // Romans
    {
        id: 'romans-8-28',
        title: 'Romans 8:28',
        book: 'Romans',
        verse: 'And we know that in all things God works for the good of those who love him, who have been called according to his purpose.',
        fullText: 'And we know that in all things God works for the good of those who love him, who have been called according to his purpose.',
    },
    {
        id: 'romans-8-38',
        title: 'Romans 8:38-39',
        book: 'Romans',
        verse: 'For I am convinced that neither death nor life... will be able to separate us from the love of God.',
        fullText: 'For I am convinced that neither death nor life, neither angels nor demons, neither the present nor the future, nor any powers, neither height nor depth, nor anything else in all creation, will be able to separate us from the love of God that is in Christ Jesus our Lord.',
    },
    {
        id: 'romans-12-2',
        title: 'Romans 12:2',
        book: 'Romans',
        verse: 'Do not conform to the pattern of this world, but be transformed by the renewing of your mind.',
        fullText: 'Do not conform to the pattern of this world, but be transformed by the renewing of your mind. Then you will be able to test and approve what God’s will is—his good, pleasing and perfect will.',
    },
    {
        id: 'romans-15-13',
        title: 'Romans 15:13',
        book: 'Romans',
        verse: 'May the God of hope fill you with all joy and peace as you trust in him...',
        fullText: 'May the God of hope fill you with all joy and peace as you trust in him, so that you may overflow with hope by the power of the Holy Spirit.',
    },
    // Joshua
    {
        id: 'joshua-1-9',
        title: 'Joshua 1:9',
        book: 'Joshua',
        verse: 'Have I not commanded you? Be strong and courageous. Do not be afraid; do not be discouraged, for the Lord your God will be with you wherever you go.',
        fullText: 'Have I not commanded you? Be strong and courageous. Do not be afraid; do not be discouraged, for the Lord your God will be with you wherever you go.',
    },
    // John
    {
        id: 'john-14-27',
        title: 'John 14:27',
        book: 'John',
        verse: 'Peace I leave with you; my peace I give you. I do not give to you as the world gives.',
        fullText: 'Peace I leave with you; my peace I give you. I do not give to you as the world gives. Do not let your hearts be troubled and do not be afraid.',
    },
    {
        id: 'john-16-33',
        title: 'John 16:33',
        book: 'John',
        verse: 'I have told you these things, so that in me you may have peace. In this world you will have trouble. But take heart! I have overcome the world.',
        fullText: 'I have told you these things, so that in me you may have peace. In this world you will have trouble. But take heart! I have overcome the world.',
    },
    {
        id: 'john-3-16',
        title: 'John 3:16',
        book: 'John',
        verse: 'For God so loved the world that he gave his one and only Son, that whoever believes in him shall not perish but have eternal life.',
        fullText: 'For God so loved the world that he gave his one and only Son, that whoever believes in him shall not perish but have eternal life.',
    },
    {
        id: 'john-8-12',
        title: 'John 8:12',
        book: 'John',
        verse: 'I am the light of the world. Whoever follows me will never walk in darkness, but will have the light of life.',
        fullText: 'When Jesus spoke again to the people, he said, “I am the light of the world. Whoever follows me will never walk in darkness, but will have the light of life.”',
    },
    // 1 Corinthians
    {
        id: '1-corinthians-13-4',
        title: '1 Corinthians 13:4-7',
        book: '1 Corinthians',
        verse: 'Love is patient, love is kind. It does not envy, it does not boast, it is not proud.',
        fullText: 'Love is patient, love is kind. It does not envy, it does not boast, it is not proud. It does not dishonor others, it is not self-seeking, it is not easily angered, it keeps no record of wrongs. Love does not delight in evil but rejoices with the truth. It always protects, always trusts, always hopes, always perseveres.',
    },
    {
        id: '1-corinthians-10-13',
        title: '1 Corinthians 10:13',
        book: '1 Corinthians',
        verse: 'No temptation has overtaken you except what is common to mankind. And God is faithful...',
        fullText: 'No temptation has overtaken you except what is common to mankind. And God is faithful; he will not let you be tempted beyond what you can bear. But when you are tempted, he will also provide a way out so that you can endure it.',
    },
    // 2 Corinthians
    {
        id: '2-corinthians-12-9',
        title: '2 Corinthians 12:9',
        book: '2 Corinthians',
        verse: 'My grace is sufficient for you, for my power is made perfect in weakness.',
        fullText: 'But he said to me, “My grace is sufficient for you, for my power is made perfect in weakness.” Therefore I will boast all the more gladly about my weaknesses, so that Christ’s power may rest on me.',
    },
    {
        id: '2-corinthians-5-17',
        title: '2 Corinthians 5:17',
        book: '2 Corinthians',
        verse: 'Therefore, if anyone is in Christ, the new creation has come: The old has gone, the new is here!',
        fullText: 'Therefore, if anyone is in Christ, the new creation has come: The old has gone, the new is here!',
    },
    {
        id: '2-corinthians-4-16',
        title: '2 Corinthians 4:16-18',
        book: '2 Corinthians',
        verse: 'Therefore we do not lose heart. Though outwardly we are wasting away, yet inwardly we are being renewed day by day.',
        fullText: 'Therefore we do not lose heart. Though outwardly we are wasting away, yet inwardly we are being renewed day by day. For our light and momentary troubles are achieving for us an eternal glory that far outweighs them all. So we fix our eyes not on what is seen, but on what is unseen, since what is seen is temporary, but what is unseen is eternal.',
    },
    // Ephesians
    {
        id: 'ephesians-2-8',
        title: 'Ephesians 2:8-9',
        book: 'Ephesians',
        verse: 'For it is by grace you have been saved, through faith—and this is not from yourselves, it is the gift of God.',
        fullText: 'For it is by grace you have been saved, through faith—and this is not from yourselves, it is the gift of God—not by works, so that no one can boast.',
    },
    {
        id: 'ephesians-4-32',
        title: 'Ephesians 4:32',
        book: 'Ephesians',
        verse: 'Be kind and compassionate to one another, forgiving each other, just as in Christ God forgave you.',
        fullText: 'Be kind and compassionate to one another, forgiving each other, just as in Christ God forgave you.',
    },
    // Deuteronomy
    {
        id: 'deuteronomy-31-6',
        title: 'Deuteronomy 31:6',
        book: 'Deuteronomy',
        verse: 'Be strong and courageous. Do not be afraid or terrified because of them, for the Lord your God goes with you; he will never leave you nor forsake you.',
        fullText: 'Be strong and courageous. Do not be afraid or terrified because of them, for the Lord your God goes with you; he will never leave you nor forsake you.',
    },
    // 1 Peter
    {
        id: '1-peter-5-7',
        title: '1 Peter 5:7',
        book: '1 Peter',
        verse: 'Cast all your anxiety on him because he cares for you.',
        fullText: 'Cast all your anxiety on him because he cares for you.',
    },
    // Hebrews
    {
        id: 'hebrews-11-1',
        title: 'Hebrews 11:1',
        book: 'Hebrews',
        verse: 'Now faith is confidence in what we hope for and assurance about what we do not see.',
        fullText: 'Now faith is confidence in what we hope for and assurance about what we do not see.',
    },
    {
        id: 'hebrews-13-8',
        title: 'Hebrews 13:8',
        book: 'Hebrews',
        verse: 'Jesus Christ is the same yesterday and today and forever.',
        fullText: 'Jesus Christ is the same yesterday and today and forever.',
    },
    // James
    {
        id: 'james-1-5',
        title: 'James 1:5',
        book: 'James',
        verse: 'If any of you lacks wisdom, you should ask God, who gives generously to all without finding fault, and it will be given to you.',
        fullText: 'If any of you lacks wisdom, you should ask God, who gives generously to all without finding fault, and it will be given to you.',
    },
    {
        id: 'james-1-12',
        title: 'James 1:12',
        book: 'James',
        verse: 'Blessed is the one who perseveres under trial because, having stood the test, that person will receive the crown of life...',
        fullText: 'Blessed is the one who perseveres under trial because, having stood the test, that person will receive the crown of life that the Lord has promised to those who love him.',
    },
    // Lamentations
    {
        id: 'lamentations-3-22',
        title: 'Lamentations 3:22-23',
        book: 'Lamentations',
        verse: 'Because of the Lord’s great love we are not consumed, for his compassions never fail. They are new every morning; great is your faithfulness.',
        fullText: 'Because of the Lord’s great love we are not consumed, for his compassions never fail. They are new every morning; great is your faithfulness.',
    },
    // Zephaniah
    {
        id: 'zephaniah-3-17',
        title: 'Zephaniah 3:17',
        book: 'Zephaniah',
        verse: 'The Lord your God is with you, the Mighty Warrior who saves. He will take great delight in you; in his love he will no longer rebuke you, but will rejoice over you with singing.',
        fullText: 'The Lord your God is with you, the Mighty Warrior who saves. He will take great delight in you; in his love he will no longer rebuke you, but will rejoice over you with singing.',
    },
    // Luke
    {
        id: 'luke-1-37',
        title: 'Luke 1:37',
        book: 'Luke',
        verse: 'For no word from God will ever fail.',
        fullText: 'For no word from God will ever fail.',
    },
     // Galatians
    {
        id: 'galatians-5-22',
        title: 'Galatians 5:22-23',
        book: 'Galatians',
        verse: 'But the fruit of the Spirit is love, joy, peace, forbearance, kindness, goodness, faithfulness, gentleness and self-control.',
        fullText: 'But the fruit of the Spirit is love, joy, peace, forbearance, kindness, goodness, faithfulness, gentleness and self-control. Against such things there is no law.',
    },
    // 1 John
    {
        id: '1-john-4-18',
        title: '1 John 4:18',
        book: '1 John',
        verse: 'There is no fear in love. But perfect love drives out fear...',
        fullText: 'There is no fear in love. But perfect love drives out fear, because fear has to do with punishment. The one who fears is not made perfect in love.',
    },
    // Colossians
    {
        id: 'colossians-3-23',
        title: 'Colossians 3:23-24',
        book: 'Colossians',
        verse: 'Whatever you do, work at it with all your heart, as working for the Lord, not for human masters...',
        fullText: 'Whatever you do, work at it with all your heart, as working for the Lord, not for human masters, since you know that you will receive an inheritance from the Lord as a reward. It is the Lord Christ you are serving.',
    },
    // 1 Thessalonians
    {
        id: '1-thessalonians-5-16',
        title: '1 Thessalonians 5:16-18',
        book: '1 Thessalonians',
        verse: 'Rejoice always, pray continually, give thanks in all circumstances...',
        fullText: 'Rejoice always, pray continually, give thanks in all circumstances; for this is God’s will for you in Christ Jesus.',
    },
    // 2 Timothy
    {
        id: '2-timothy-1-7',
        title: '2 Timothy 1:7',
        book: '2 Timothy',
        verse: 'For the Spirit God gave us does not make us timid, but gives us power, love and self-discipline.',
        fullText: 'For the Spirit God gave us does not make us timid, but gives us power, love and self-discipline.',
    },
    // Nahum
    {
        id: 'nahum-1-7',
        title: 'Nahum 1:7',
        book: 'Nahum',
        verse: 'The Lord is good, a refuge in times of trouble. He cares for those who trust in him.',
        fullText: 'The Lord is good, a refuge in times of trouble. He cares for those who trust in him.',
    },
    // Mark
    {
        id: 'mark-10-27',
        title: 'Mark 10:27',
        book: 'Mark',
        verse: 'Jesus looked at them and said, “With man this is impossible, but not with God; all things are possible with God.”',
        fullText: 'Jesus looked at them and said, “With man this is impossible, but not with God; all things are possible with God.”',
    },
    // Numbers
    {
        id: 'numbers-6-24',
        title: 'Numbers 6:24-26',
        book: 'Numbers',
        verse: 'The Lord bless you and keep you; the Lord make his face shine on you and be gracious to you...',
        fullText: 'The Lord bless you and keep you; the Lord make his face shine on you and be gracious to you; the Lord turn his face toward you and give you peace.',
    },
    // 1 Chronicles
    {
        id: '1-chronicles-16-11',
        title: '1 Chronicles 16:11',
        book: '1 Chronicles',
        verse: 'Look to the Lord and his strength; seek his face always.',
        fullText: 'Look to the Lord and his strength; seek his face always.',
    },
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

    

    