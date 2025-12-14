
"use client";

import React, { useState, useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import ReflectionInput from './ReflectionInput';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

const passages = [
    // --- Generic Passages ---
    {
        id: 'psalm-23',
        title: 'Psalm 23',
        book: 'Psalms',
        verse: 'The Lord is my shepherd; I shall not want.',
        fullText: 'The Lord is my shepherd; I shall not want. He makes me to lie down in green pastures: He leads me beside the still waters. He restores my soul. Yea, though I walk through the valley of the shadow of death, I will fear no evil: for You are with me; Your rod and Your staff they comfort me.',
    },
    {
        id: 'psalm-91',
        title: 'Psalm 91',
        book: 'Psalms',
        verse: 'Whoever dwells in the shelter of the Most High will rest in the shadow of the Almighty.',
        fullText: 'Whoever dwells in the shelter of the Most High will rest in the shadow of the Almighty. I will say of the Lord, “He is my refuge and my fortress, my God, in whom I trust.” He will cover you with His feathers, and under His wings you will find refuge; His faithfulness will be your shield and rampart. You will not fear the terror of night, nor the arrow that flies by day.',
    },
    {
        id: 'psalm-46',
        title: 'Psalm 46',
        book: 'Psalms',
        verse: 'God is our refuge and strength, an ever-present help in trouble.',
        fullText: 'God is our refuge and strength, an ever-present help in trouble. Therefore we will not fear, though the earth give way and the mountains fall into the heart of the sea. The Lord Almighty is with us; the God of Jacob is our fortress. He says, “Be still, and know that I am God.”',
    },
    {
        id: 'psalm-121',
        title: 'Psalm 121',
        book: 'Psalms',
        verse: 'I lift up my eyes to the mountains—where does my help come from? My help comes from the Lord, the Maker of heaven and earth.',
        fullText: 'I lift up my eyes to the mountains— where does my help come from? My help comes from the Lord, the Maker of heaven and earth. He will not let your foot slip— He who watches over you will not slumber. The Lord watches over you— the Lord is your shade at your right hand. The Lord will keep you from all harm— He will watch over your life.',
    },
     {
        id: 'psalm-139-14',
        title: 'Psalm 139:14',
        book: 'Psalms',
        verse: 'I praise You because I am fearfully and wonderfully made; Your works are wonderful, I know that full well.',
        fullText: 'I praise You because I am fearfully and wonderfully made; Your works are wonderful, I know that full well. My frame was not hidden from You when I was made in the secret place, when I was woven together in the depths of the earth.',
    },
    {
        id: 'psalm-19-1',
        title: 'Psalm 19:1',
        book: 'Psalms',
        verse: 'The heavens declare the glory of God; the skies proclaim the work of His hands.',
        fullText: 'The heavens declare the glory of God; the skies proclaim the work of His hands. Day after day they pour forth speech; night after night they reveal knowledge. They have no speech, they use no words; no sound is heard from them. Yet their voice goes out into all the earth, their words to the ends of the world.',
    },
    {
        id: 'psalm-37-4',
        title: 'Psalm 37:4',
        book: 'Psalms',
        verse: 'Take delight in the Lord, and He will give you the desires of your heart.',
        fullText: 'Take delight in the Lord, and He will give you the desires of your heart. Commit your way to the Lord; trust in Him and He will do this: He will make your righteous reward shine like the dawn, your vindication like the noonday sun.',
    },
    {
        id: 'psalm-1-1',
        title: 'Psalm 1:1-3',
        book: 'Psalms',
        verse: 'Blessed is the one who does not walk in step with the wicked.',
        fullText: 'Blessed is the one who does not walk in step with the wicked or stand in the way that sinners take or sit in the company of mockers, but whose delight is in the law of the Lord, and who meditates on His law day and night. That person is like a tree planted by streams of water, which yields its fruit in season and whose leaf does not wither—whatever they do prospers.',
    },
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
        verse: 'You will keep in perfect peace those whose minds are steadfast, because they trust in You.',
        fullText: 'You will keep in perfect peace those whose minds are steadfast, because they trust in You. Trust in the Lord forever, for the Lord, the Lord himself, is the Rock eternal.',
    },
    {
        id: 'isaiah-43-2',
        title: 'Isaiah 43:2',
        book: 'Isaiah',
        verse: 'When you pass through the waters, I will be with you; and when you pass through the rivers, they will not sweep over you.',
        fullText: 'When you pass through the waters, I will be with you; and when you pass through the rivers, they will not sweep over you. When you walk through the fire, you will not be burned; the flames will not set you ablaze.',
    },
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
    {
        id: 'proverbs-3-5',
        title: 'Proverbs 3:5-6',
        book: 'Proverbs',
        verse: 'Trust in the Lord with all your heart and lean not on your own understanding.',
        fullText: 'Trust in the Lord with all your heart and lean not on your own understanding; in all your ways submit to Him, and He will make your paths straight.',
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
    {
        id: 'philippians-4-13',
        title: 'Philippians 4:13',
        book: 'Philippians',
        verse: 'I can do all this through Him who gives me strength.',
        fullText: 'I can do all this through Him who gives me strength.',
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
        verse: '...Being confident of this, that He who began a good work in you will carry it on to completion until the day of Christ Jesus.',
        fullText: '...being confident of this, that He who began a good work in you will carry it on to completion until the day of Christ Jesus.',
    },
    {
        id: 'philippians-4-8',
        title: 'Philippians 4:8',
        book: 'Philippians',
        verse: 'Finally, brothers and sisters, whatever is true, whatever is noble, whatever is right, whatever is pure... think about such things.',
        fullText: 'Finally, brothers and sisters, whatever is true, whatever is noble, whatever is right, whatever is pure, whatever is lovely, whatever is admirable—if anything is excellent or praiseworthy—think about such things.',
    },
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
        verse: 'But blessed is the one who trusts in the Lord, whose confidence is in Him.',
        fullText: 'But blessed is the one who trusts in the Lord, whose confidence is in Him. They will be like a tree planted by the water that sends out its roots by the stream. It does not fear when heat comes; its leaves are always green. It has no worries in a year of drought and never fails to bear fruit.',
    },
    {
        id: 'romans-8-28',
        title: 'Romans 8:28',
        book: 'Romans',
        verse: 'And we know that in all things God works for the good of those who love Him, who have been called according to His purpose.',
        fullText: 'And we know that in all things God works for the good of those who love Him, who have been called according to His purpose.',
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
        fullText: 'Do not conform to the pattern of this world, but be transformed by the renewing of your mind. Then you will be able to test and approve what God’s will is—His good, pleasing and perfect will.',
    },
    {
        id: 'romans-15-13',
        title: 'Romans 15:13',
        book: 'Romans',
        verse: 'May the God of hope fill you with all joy and peace as you trust in Him...',
        fullText: 'May the God of hope fill you with all joy and peace as you trust in Him, so that you may overflow with hope by the power of the Holy Spirit.',
    },
    {
        id: 'joshua-1-9',
        title: 'Joshua 1:9',
        book: 'Joshua',
        verse: 'Have I not commanded you? Be strong and courageous. Do not be afraid; do not be discouraged, for the Lord your God will be with you wherever you go.',
        fullText: 'Have I not commanded you? Be strong and courageous. Do not be afraid; do not be discouraged, for the Lord your God will be with you wherever you go.',
    },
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
        verse: 'For God so loved the world that He gave His one and only Son, that whoever believes in Him shall not perish but have eternal life.',
        fullText: 'For God so loved the world that He gave His one and only Son, that whoever believes in Him shall not perish but have eternal life.',
    },
    {
        id: 'john-8-12',
        title: 'John 8:12',
        book: 'John',
        verse: 'I am the light of the world. Whoever follows me will never walk in darkness, but will have the light of life.',
        fullText: 'When Jesus spoke again to the people, He said, “I am the light of the world. Whoever follows me will never walk in darkness, but will have the light of life.”',
    },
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
        fullText: 'No temptation has overtaken you except what is common to mankind. And God is faithful; He will not let you be tempted beyond what you can bear. But when you are tempted, He will also provide a way out so that you can endure it.',
    },
    {
        id: '2-corinthians-12-9',
        title: '2 Corinthians 12:9',
        book: '2 Corinthians',
        verse: 'My grace is sufficient for you, for my power is made perfect in weakness.',
        fullText: 'But He said to me, “My grace is sufficient for you, for my power is made perfect in weakness.” Therefore I will boast all the more gladly about my weaknesses, so that Christ’s power may rest on me.',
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
    {
        id: 'deuteronomy-31-6',
        title: 'Deuteronomy 31:6',
        book: 'Deuteronomy',
        verse: 'Be strong and courageous. Do not be afraid or terrified because of them, for the Lord your God goes with you; He will never leave you nor forsake you.',
        fullText: 'Be strong and courageous. Do not be afraid or terrified because of them, for the Lord your God goes with you; He will never leave you nor forsake you.',
    },
    {
        id: '1-peter-5-7',
        title: '1 Peter 5:7',
        book: '1 Peter',
        verse: 'Cast all your anxiety on Him because He cares for you.',
        fullText: 'Cast all your anxiety on Him because He cares for you.',
    },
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
        fullText: 'Blessed is the one who perseveres under trial because, having stood the test, that person will receive the crown of life that the Lord has promised to those who love Him.',
    },
    {
        id: 'lamentations-3-22',
        title: 'Lamentations 3:22-23',
        book: 'Lamentations',
        verse: 'Because of the Lord’s great love we are not consumed, for His compassions never fail. They are new every morning; great is Your faithfulness.',
        fullText: 'Because of the Lord’s great love we are not consumed, for His compassions never fail. They are new every morning; great is Your faithfulness.',
    },
    {
        id: 'zephaniah-3-17',
        title: 'Zephaniah 3:17',
        book: 'Zephaniah',
        verse: 'The Lord your God is with you, the Mighty Warrior who saves. He will take great delight in you; in His love He will no longer rebuke you, but will rejoice over you with singing.',
        fullText: 'The Lord your God is with you, the Mighty Warrior who saves. He will take great delight in you; in His love He will no longer rebuke you, but will rejoice over you with singing.',
    },
    {
        id: 'luke-1-37',
        title: 'Luke 1:37',
        book: 'Luke',
        verse: 'For no word from God will ever fail.',
        fullText: 'For no word from God will ever fail.',
    },
     {
        id: 'galatians-5-22',
        title: 'Galatians 5:22-23',
        book: 'Galatians',
        verse: 'But the fruit of the Spirit is love, joy, peace, forbearance, kindness, goodness, faithfulness, gentleness and self-control.',
        fullText: 'But the fruit of the Spirit is love, joy, peace, forbearance, kindness, goodness, faithfulness, gentleness and self-control. Against such things there is no law.',
    },
    {
        id: '1-john-4-18',
        title: '1 John 4:18',
        book: '1 John',
        verse: 'There is no fear in love. But perfect love drives out fear...',
        fullText: 'There is no fear in love. But perfect love drives out fear, because fear has to do with punishment. The one who fears is not made perfect in love.',
    },
    {
        id: 'colossians-3-23',
        title: 'Colossians 3:23-24',
        book: 'Colossians',
        verse: 'Whatever you do, work at it with all your heart, as working for the Lord, not for human masters...',
        fullText: 'Whatever you do, work at it with all your heart, as working for the Lord, not for human masters, since you know that you will receive an inheritance from the Lord as a reward. It is the Lord Christ you are serving.',
    },
    {
        id: '1-thessalonians-5-16',
        title: '1 Thessalonians 5:16-18',
        book: '1 Thessalonians',
        verse: 'Rejoice always, pray continually, give thanks in all circumstances...',
        fullText: 'Rejoice always, pray continually, give thanks in all circumstances; for this is God’s will for you in Christ Jesus.',
    },
    {
        id: '2-timothy-1-7',
        title: '2 Timothy 1:7',
        book: '2 Timothy',
        verse: 'For the Spirit God gave us does not make us timid, but gives us power, love and self-discipline.',
        fullText: 'For the Spirit God gave us does not make us timid, but gives us power, love and self-discipline.',
    },
    {
        id: 'nahum-1-7',
        title: 'Nahum 1:7',
        book: 'Nahum',
        verse: 'The Lord is good, a refuge in times of trouble. He cares for those who trust in Him.',
        fullText: 'The Lord is good, a refuge in times of trouble. He cares for those who trust in Him.',
    },
    {
        id: 'mark-10-27',
        title: 'Mark 10:27',
        book: 'Mark',
        verse: 'Jesus looked at them and said, “With man this is impossible, but not with God; all things are possible with God.”',
        fullText: 'Jesus looked at them and said, “With man this is impossible, but not with God; all things are possible with God.”',
    },
    {
        id: 'numbers-6-24',
        title: 'Numbers 6:24-26',
        book: 'Numbers',
        verse: 'The Lord bless you and keep you; the Lord make His face shine on you and be gracious to you...',
        fullText: 'The Lord bless you and keep you; the Lord make His face shine on you and be gracious to you; the Lord turn His face toward you and give you peace.',
    },
    {
        id: '1-chronicles-16-11',
        title: '1 Chronicles 16:11',
        book: '1 Chronicles',
        verse: 'Look to the Lord and His strength; seek His face always.',
        fullText: 'Look to the Lord and His strength; seek His face always.',
    },
    {
        id: 'genesis-1-1',
        title: 'Genesis 1:1',
        book: 'Genesis',
        verse: 'In the beginning God created the heavens and the earth.',
        fullText: 'In the beginning God created the heavens and the earth. Now the earth was formless and empty, darkness was over the surface of the deep, and the Spirit of God was hovering over the waters.',
    },
    {
        id: 'exodus-14-14',
        title: 'Exodus 14:14',
        book: 'Exodus',
        verse: 'The Lord will fight for you; you need only to be still.',
        fullText: 'The Lord will fight for you; you need only to be still.',
    },
    {
        id: 'leviticus-19-18',
        title: 'Leviticus 19:18',
        book: 'Leviticus',
        verse: '...Love your neighbor as yourself. I am the Lord.',
        fullText: 'Do not seek revenge or bear a grudge against anyone among your people, but love your neighbor as yourself. I am the Lord.',
    },
    {
        id: 'ruth-1-16',
        title: 'Ruth 1:16',
        book: 'Ruth',
        verse: 'But Ruth replied, "Don’t urge me to leave you or to turn back from you. Where you go I will go, and where you stay I will stay..."',
        fullText: 'But Ruth replied, "Don’t urge me to leave you or to turn back from you. Where you go I will go, and where you stay I will stay. Your people will be my people and your God my God."',
    },
    {
        id: '1-samuel-16-7',
        title: '1 Samuel 16:7',
        book: '1 Samuel',
        verse: '...The Lord does not look at the things people look at. People look at the outward appearance, but the Lord looks at the heart.',
        fullText: 'But the Lord said to Samuel, “Do not consider his appearance or his height, for I have rejected him. The Lord does not look at the things people look at. People look at the outward appearance, but the Lord looks at the heart.”',
    },
    {
        id: '2-samuel-22-3',
        title: '2 Samuel 22:3',
        book: '2 Samuel',
        verse: 'My God is my rock, in whom I take refuge, my shield and the horn of my salvation...',
        fullText: 'My God is my rock, in whom I take refuge, my shield and the horn of my salvation. He is my stronghold, my refuge and my savior— from violent people you save me.',
    },
    {
        id: '1-kings-8-56',
        title: '1 Kings 8:56',
        book: '1 Kings',
        verse: 'Praise be to the Lord, who has given rest to His people Israel just as He promised. Not one word has failed of all the good promises He gave...',
        fullText: 'Praise be to the Lord, who has given rest to His people Israel just as He promised. Not one word has failed of all the good promises He gave through His servant Moses.',
    },
    {
        id: '2-kings-20-5',
        title: '2 Kings 20:5',
        book: '2 Kings',
        verse: '...I have heard your prayer and seen your tears; I will heal you.',
        fullText: 'Go back and tell Hezekiah, the ruler of my people, ‘This is what the Lord, the God of your father David, says: I have heard your prayer and seen your tears; I will heal you.',
    },
    {
        id: '2-chronicles-7-14',
        title: '2 Chronicles 7:14',
        book: '2 Chronicles',
        verse: 'If my people, who are called by my name, will humble themselves and pray and seek my face...',
        fullText: 'if my people, who are called by my name, will humble themselves and pray and seek my face and turn from their wicked ways, then I will hear from heaven, and I will forgive their sin and will heal their land.',
    },
    {
        id: 'ezra-10-4',
        title: 'Ezra 10:4',
        book: 'Ezra',
        verse: 'Rise up; this matter is in your hands. We will support you, so take courage and do it.',
        fullText: 'Rise up; this matter is in your hands. We will support you, so take courage and do it.',
    },
    {
        id: 'nehemiah-8-10',
        title: 'Nehemiah 8:10',
        book: 'Nehemiah',
        verse: '...Do not grieve, for the joy of the Lord is your strength.',
        fullText: 'Nehemiah said, “Go and enjoy choice food and sweet drinks, and send some to those who have nothing prepared. This day is holy to our Lord. Do not grieve, for the joy of the Lord is your strength.”',
    },
    {
        id: 'esther-4-14',
        title: 'Esther 4:14',
        book: 'Esther',
        verse: 'And who knows but that you have come to your royal position for such a time as this?',
        fullText: 'For if you remain silent at this time, relief and deliverance for the Jews will arise from another place, but you and your father’s family will perish. And who knows but that you have come to your royal position for such a time as this?',
    },
    {
        id: 'job-19-25',
        title: 'Job 19:25',
        book: 'Job',
        verse: 'I know that my redeemer lives, and that in the end He will stand on the earth.',
        fullText: 'I know that my redeemer lives, and that in the end He will stand on the earth. And after my skin has been destroyed, yet in my flesh I will see God.',
    },
    {
        id: 'song-of-songs-8-7',
        title: 'Song of Songs 8:7',
        book: 'Song of Songs',
        verse: 'Many waters cannot quench love; rivers cannot sweep it away.',
        fullText: 'Many waters cannot quench love; rivers cannot sweep it away. If one were to give all the wealth of one’s house for love, it would be utterly scorned.',
    },
    {
        id: 'daniel-2-22',
        title: 'Daniel 2:22',
        book: 'Daniel',
        verse: 'He reveals deep and hidden things; He knows what lies in darkness, and light dwells with Him.',
        fullText: 'He reveals deep and hidden things; He knows what lies in darkness, and light dwells with Him.',
    },
    {
        id: 'hosea-14-9',
        title: 'Hosea 14:9',
        book: 'Hosea',
        verse: 'Who is wise? Let them realize these things. Who is discerning? Let them understand. The ways of the Lord are right...',
        fullText: 'Who is wise? Let them realize these things. Who is discerning? Let them understand. The ways of the Lord are right; the righteous walk in them, but the rebellious stumble in them.',
    },
    {
        id: 'joel-2-25',
        title: 'Joel 2:25',
        book: 'Joel',
        verse: 'I will repay you for the years the locusts have eaten...',
        fullText: 'I will repay you for the years the locusts have eaten— the great locust and the young locust, the other locusts and the locust swarm— my great army that I sent among you.',
    },
    {
        id: 'amos-5-24',
        title: 'Amos 5:24',
        book: 'Amos',
        verse: 'But let justice roll on like a river, righteousness like a never-failing stream!',
        fullText: 'But let justice roll on like a river, righteousness like a never-failing stream!',
    },
    {
        id: 'obadiah-1-15',
        title: 'Obadiah 1:15',
        book: 'Obadiah',
        verse: 'The day of the Lord is near for all nations. As you have done, it will be done to you; your deeds will return upon your own head.',
        fullText: 'The day of the Lord is near for all nations. As you have done, it will be done to you; your deeds will return upon your own head.',
    },
    {
        id: 'jonah-2-2',
        title: 'Jonah 2:2',
        book: 'Jonah',
        verse: 'In my distress I called to the Lord, and He answered me. From deep in the realm of the dead I called for help, and You listened to my cry.',
        fullText: 'He said: “In my distress I called to the Lord, and He answered me. From deep in the realm of the dead I called for help, and You listened to my cry.”',
    },
    {
        id: 'micah-6-8',
        title: 'Micah 6:8',
        book: 'Micah',
        verse: 'And what does the Lord require of you? To act justly and to love mercy and to walk humbly with your God.',
        fullText: 'He has shown you, O mortal, what is good. And what does the Lord require of you? To act justly and to love mercy and to walk humbly with your God.',
    },
    {
        id: 'habakkuk-3-19',
        title: 'Habakkuk 3:19',
        book: 'Habakkuk',
        verse: 'The Sovereign Lord is my strength; He makes my feet like the feet of a deer, He enables me to tread on the heights.',
        fullText: 'The Sovereign Lord is my strength; He makes my feet like the feet of a deer, He enables me to tread on the heights.',
    },
    {
        id: 'haggai-2-9',
        title: 'Haggai 2:9',
        book: 'Haggai',
        verse: '‘The glory of this present house will be greater than the glory of the former house,’ says the Lord Almighty. ‘And in this place I will grant peace...’',
        fullText: '‘The glory of this present house will be greater than the glory of the former house,’ says the Lord Almighty. ‘And in this place I will grant peace,’ declares the Lord Almighty.',
    },
    {
        id: 'zechariah-4-6',
        title: 'Zechariah 4:6',
        book: 'Zechariah',
        verse: '‘Not by might nor by power, but by my Spirit,’ says the Lord Almighty.',
        fullText: 'So he said to me, “This is the word of the Lord to Zerubbabel: ‘Not by might nor by power, but by my Spirit,’ says the Lord Almighty.”',
    },
    {
        id: 'malachi-4-2',
        title: 'Malachi 4:2',
        book: 'Malachi',
        verse: 'But for you who revere my name, the sun of righteousness will rise with healing in its rays.',
        fullText: 'But for you who revere my name, the sun of righteousness will rise with healing in its rays. And you will go out and frolic like well-fed calves.',
    },
    {
        id: 'acts-1-8',
        title: 'Acts 1:8',
        book: 'Acts',
        verse: 'But you will receive power when the Holy Spirit comes on you; and you will be my witnesses...',
        fullText: 'But you will receive power when the Holy Spirit comes on you; and you will be my witnesses in Jerusalem, and in all Judea and Samaria, and to the ends of the earth.',
    },
    {
        id: 'titus-3-5',
        title: 'Titus 3:5',
        book: 'Titus',
        verse: 'He saved us, not because of righteous things we had done, but because of His mercy.',
        fullText: 'He saved us, not because of righteous things we had done, but because of His mercy. He saved us through the washing of rebirth and renewal by the Holy Spirit.',
    },
    {
        id: 'philemon-1-7',
        title: 'Philemon 1:7',
        book: 'Philemon',
        verse: 'Your love has given me great joy and encouragement, because you, brother, have refreshed the hearts of the Lord’s people.',
        fullText: 'Your love has given me great joy and encouragement, because you, brother, have refreshed the hearts of the Lord’s people.',
    },
    {
        id: '2-peter-1-3',
        title: '2 Peter 1:3',
        book: '2 Peter',
        verse: 'His divine power has given us everything we need for a godly life through our knowledge of Him who called us...',
        fullText: 'His divine power has given us everything we need for a godly life through our knowledge of Him who called us by His own glory and goodness.',
    },
    {
        id: '2-john-1-6',
        title: '2 John 1:6',
        book: '2 John',
        verse: 'And this is love: that we walk in obedience to His commands.',
        fullText: 'And this is love: that we walk in obedience to His commands. As you have heard from the beginning, His command is that you walk in love.',
    },
    {
        id: '3-john-1-4',
        title: '3 John 1:4',
        book: '3 John',
        verse: 'I have no greater joy than to hear that my children are walking in the truth.',
        fullText: 'I have no greater joy than to hear that my children are walking in the truth.',
    },
    {
        id: 'jude-1-24',
        title: 'Jude 1:24-25',
        book: 'Jude',
        verse: 'To Him who is able to keep you from stumbling and to present you before His glorious presence...',
        fullText: 'To Him who is able to keep you from stumbling and to present you before His glorious presence without fault and with great joy— to the only God our Savior be glory, majesty, power and authority, through Jesus Christ our Lord, before all ages, now and forevermore! Amen.',
    },
    {
        id: 'revelation-21-4',
        title: 'Revelation 21:4',
        book: 'Revelation',
        verse: '‘He will wipe every tear from their eyes. There will be no more death’ or mourning or crying or pain...',
        fullText: '‘He will wipe every tear from their eyes. There will be no more death’ or mourning or crying or pain, for the old order of things has passed away.',
    },

    // --- Family Names ---
    { name: "Mama", id: 'proverbs-31-15', title: 'Proverbs 31:15', book: 'Proverbs', verse: "Proverbs 31:15", text: "She gets up while it is still night; she provides food for her family...", fullText: "She gets up while it is still night; she provides food for her family and portions for her female servants." },
    { name: "Kong Kong", id: 'proverbs-15-23', title: 'Proverbs 15:23', book: 'Proverbs', verse: "Proverbs 15:23", text: "A person finds joy in giving an apt reply—and how good is a timely word!", fullText: "A person finds joy in giving an apt reply—and how good is a timely word!" },
    { name: "Amanda", id: '1-john-3-1', title: '1 John 3:1', book: '1 John', verse: '1 John 3:1', text: "See what great love the Father has lavished on us, that we should be called children of God!", fullText: 'See what great love the Father has lavished on us, that we should be called children of God! And that is what we are! The reason the world does not know us is that it did not know Him.' },
    { name: "Andy", id: 'andy-joshua-1-9-family', title: 'Joshua 1:9', book: 'Joshua', verse: "Joshua 1:9", text: "Be strong and courageous. Do not be afraid; do not be discouraged, for the Lord your God will be with you wherever you go.", fullText: "Have I not commanded you? Be strong and courageous. Do not be afraid; do not be discouraged, for the Lord your God will be with you wherever you go." },
    { name: "Anthony", id: '1-peter-2-9', title: '1 Peter 2:9', book: '1 Peter', verse: "1 Peter 2:9", text: "But you are a chosen people, a royal priesthood, a holy nation, God’s special possession...", fullText: "But you are a chosen people, a royal priesthood, a holy nation, God’s special possession, that you may declare the praises of him who called you out of darkness into his wonderful light." },
    { name: "Benjamin", id: 'deuteronomy-33-12', title: 'Deuteronomy 33:12', book: 'Deuteronomy', verse: "Deuteronomy 33:12", text: "Let the beloved of the Lord rest secure in Him, for He shields him all day long...", fullText: 'About Benjamin he said: "Let the beloved of the Lord rest secure in Him, for He shields him all day long, and the one the Lord loves rests between His shoulders."' },
    { name: "Brandon", id: 'ephesians-6-10', title: 'Ephesians 6:10', book: 'Ephesians', verse: "Ephesians 6:10", text: "Finally, be strong in the Lord and in His mighty power.", fullText: 'Finally, be strong in the Lord and in His mighty power. Put on the full armor of God, so that you can take your stand against the devil’s schemes.' },
    { name: "Carissa-Joy", id: 'nehemiah-8-10-family-joy', title: 'Nehemiah 8:10', book: 'Nehemiah', verse: "Nehemiah 8:10", text: "The joy of the Lord is your strength.", fullText: "Nehemiah said, “Go and enjoy choice food and sweet drinks, and send some to those who have nothing prepared. This day is holy to our Lord. Do not grieve, for the joy of the Lord is your strength.”" },
    { name: "Chelsea", id: 'song-of-songs-2-12-family', title: 'Song of Songs 2:12', book: 'Song of Songs', verse: "Song of Songs 2:12", text: "Flowers appear on the earth; the season of singing has come...", fullText: 'Flowers appear on the earth; the season of singing has come, the cooing of doves is heard in our land. The fig tree forms its early fruit; the blossoming vines spread their fragrance.' },
    { name: "Cheryl-Grace", id: '2-timothy-1-9-family-grace', title: '2 Timothy 1:9', book: '2 Timothy', verse: '2 Timothy 1:9', text: 'He has saved us and called us to a holy life—not because of anything we have done but because of His own purpose and grace.', fullText: 'He has saved us and called us to a holy life—not because of anything we have done but because of his own purpose and grace, which was given us in Christ Jesus before the beginning of time.' },
    { name: "Christine", id: 'colossians-3-12-family-christine', title: 'Colossians 3:12', book: 'Colossians', verse: 'Colossians 3:12', text: 'Therefore, as God’s chosen people, holy and dearly loved, clothe yourselves with compassion, kindness, humility, gentleness and patience.', fullText: 'Therefore, as God’s chosen people, holy and dearly loved, clothe yourselves with compassion, kindness, humility, gentleness and patience.' },
    { name: "Christopher", id: 'galatians-6-2', title: 'Galatians 6:2', book: 'Galatians', verse: "Galatians 6:2", text: "Carry each other’s burdens, and in this way you will fulfill the law of Christ.", fullText: 'Carry each other’s burdens, and in this way you will fulfill the law of Christ.' },
    { name: "Daisy", id: 'genesis-1-12', title: 'Genesis 1:12', book: 'Genesis', verse: "Genesis 1:12", text: "The land produced vegetation: plants bearing seed according to their kinds and trees bearing fruit with seed in it according to their kinds. And God saw that it was good.", fullText: 'The land produced vegetation: plants bearing seed according to their kinds and trees bearing fruit with seed in it according to their kinds. And God saw that it was good.' },
    { name: "Daniel", id: 'daniel-family-2-22', title: 'Daniel 2:22', book: 'Daniel', verse: "Daniel 2:22", text: "He reveals deep and hidden things; He knows what lies in darkness, and light dwells with Him.", fullText: 'He reveals deep and hidden things; He knows what lies in darkness, and light dwells with Him.' },
    { name: "David", id: 'psalm-18-2', title: 'Psalm 18:2', book: 'Psalms', verse: "Psalm 18:2", text: "The Lord is my rock, my fortress and my deliverer; my God is my rock, in whom I take refuge.", fullText: 'The Lord is my rock, my fortress and my deliverer; my God is my rock, in whom I take refuge, my shield and the horn of my salvation, my stronghold.' },
    { name: "Dianah", id: 'dianah-psalm-139-14', title: 'Psalm 139:14', book: 'Psalms', verse: 'Psalm 139:14', text: 'I praise you because I am fearfully and wonderfully made; your works are wonderful, I know that full well.', fullText: 'I praise you because I am fearfully and wonderfully made; your works are wonderful, I know that full well. My frame was not hidden from you when I was made in the secret place, when I was woven together in the depths of the earth.' },
    { name: "Esther", id: 'esther-4-14-family', title: 'Esther 4:14', book: 'Esther', verse: "Esther 4:14", text: "And who knows but that you have come to your royal position for such a time as this?", fullText: 'For if you remain silent at this time, relief and deliverance for the Jews will arise from another place, but you and your father’s family will perish. And who knows but that you have come to your royal position for such a time as this?' },
    { name: "Gracie", id: '2-corinthians-9-8', title: '2 Corinthians 9:8', book: '2 Corinthians', verse: "2 Corinthians 9:8", text: "And God is able to bless you abundantly, so that in all things at all times, having all that you need, you will abound in every good work.", fullText: 'And God is able to bless you abundantly, so that in all things at all times, having all that you need, you will abound in every good work.' },
    { name: "Gwendalynn", id: 'ephesians-1-3', title: 'Ephesians 1:3', book: 'Ephesians', verse: "Ephesians 1:3", text: "Praise be to the God and Father of our Lord Jesus Christ, who has blessed us in the heavenly realms with every spiritual blessing in Christ.", fullText: 'Praise be to the God and Father of our Lord Jesus Christ, who has blessed us in the heavenly realms with every spiritual blessing in Christ.' },
    { name: "Horace", id: 'ecclesiastes-3-1', title: 'Ecclesiastes 3:1', book: 'Ecclesiastes', verse: "Ecclesiastes 3:1", text: "There is a time for everything, and a season for every activity under the heavens.", fullText: 'There is a time for everything, and a season for every activity under the heavens: a time to be born and a time to die, a time to plant and a time to uproot, a time to kill and a time to heal, a time to tear down and a time to build.' },
    { name: "Isaac", id: 'genesis-21-6', title: 'Genesis 21:6', book: 'Genesis', verse: "Genesis 21:6", text: "God has brought me laughter, and everyone who hears about this will laugh with me.", fullText: 'Sarah said, “God has brought me laughter, and everyone who hears about this will laugh with me.”' },
    { name: "James", id: 'james-family-1-5', title: 'James 1:5', book: 'James', verse: "James 1:5", text: "If any of you lacks wisdom, you should ask God, who gives generously to all without finding fault, and it will be given to you.", fullText: 'If any of you lacks wisdom, you should ask God, who gives generously to all without finding fault, and it will be given to you.' },
    { name: "Jane", id: 'jane-john-1-16', title: 'John 1:16', book: 'John', verse: 'John 1:16', text: 'Out of his fullness we have all received grace in place of grace already given.', fullText: 'Out of his fullness we have all received grace in place of grace already given.' },
    { name: "Jeremy", id: 'jeremy-jeremiah-29-11', title: 'Jeremiah 29:11', book: 'Jeremiah', verse: 'Jeremiah 29:11', text: '"For I know the plans I have for you," declares the Lord, "plans to prosper you and not to harm you..."', fullText: '"For I know the plans I have for you," declares the Lord, "plans to prosper you and not to harm you, plans to give you hope and a future."' },
    { name: "John", id: 'john-1-5', title: 'John 1:5', book: 'John', verse: "John 1:5", text: "The light shines in the darkness, and the darkness has not overcome it.", fullText: 'The light shines in the darkness, and the darkness has not overcome it.' },
    { name: "John-David", id: 'psalm-84-11', title: 'Psalm 84:11', book: 'Psalms', verse: "Psalm 84:11", text: "For the Lord God is a sun and shield; the Lord bestows favor and honor; no good thing does He withhold from those whose walk is blameless.", fullText: 'For the Lord God is a sun and shield; the Lord bestows favor and honor; no good thing does He withhold from those whose walk is blameless.' },
    { name: "Jonathan", id: '1-samuel-18-1', title: '1 Samuel 18:1', book: '1 Samuel', verse: "1 Samuel 18:1", text: "The soul of Jonathan was knit to the soul of David, and Jonathan loved him as his own soul.", fullText: 'As soon as he had finished speaking to Saul, the soul of Jonathan was knit to the soul of David, and Jonathan loved him as his own soul.' },
    { name: "Julia", id: 'julia-romans-15-13', title: 'Romans 15:13', book: 'Romans', verse: "Romans 15:13", text: 'May the God of hope fill you with all joy and peace as you trust in Him...', fullText: 'May the God of hope fill you with all joy and peace as you trust in Him, so that you may overflow with hope by the power of the Holy Spirit.' },
    { name: "Kelli-Ann", id: 'kellian-isaiah-61-10', title: 'Isaiah 61:10', book: 'Isaiah', verse: 'Isaiah 61:10', text: 'I delight greatly in the Lord; my soul rejoices in my God. For he has clothed me with garments of salvation and arrayed me in a robe of his righteousness.', fullText: 'I delight greatly in the Lord; my soul rejoices in my God. For he has clothed me with garments of salvation and arrayed me in a robe of his righteousness, as a bridegroom adorns his head like a priest, and as a bride adorns herself with her jewels.' },
    { name: "Kristel", id: 'psalm-51-10', title: 'Psalm 51:10', book: 'Psalms', verse: "Psalm 51:10", text: "Create in me a pure heart, O God, and renew a steadfast spirit within me.", fullText: 'Create in me a pure heart, O God, and renew a steadfast spirit within me. Do not cast me from your presence or take your Holy Spirit from me. Restore to me the joy of your salvation and grant me a willing spirit, to sustain me.' },
    { name: "Lawrence", id: '2-timothy-4-7', title: '2 Timothy 4:7', book: '2 Timothy', verse: "2 Timothy 4:7", text: "I have fought the good fight, I have finished the race, I have kept the faith.", fullText: 'I have fought the good fight, I have finished the race, I have kept the faith. Now there is in store for me the crown of righteousness, which the Lord, the righteous Judge, will award to me on that day—and not only to me, but also to all who have longed for His appearing.' },
    { name: "Leslie", id: 'leslie-psalm-46-5', title: 'Psalm 46:5', book: 'Psalms', verse: 'Psalm 46:5', text: 'God is within her, she will not fall; God will help her at break of day.', fullText: 'God is within her, she will not fall; God will help her at break of day.' },
    { name: "Lily", id: 'matthew-6-28', title: 'Matthew 6:28-29', book: 'Matthew', verse: "Matthew 6:28-29", text: "See how the flowers of the field grow. They do not labor or spin. Yet I tell you that not even Solomon in all his splendor was dressed like one of these.", fullText: 'And why do you worry about clothes? See how the flowers of the field grow. They do not labor or spin. Yet I tell you that not even Solomon in all his splendor was dressed like one of these.' },
    { name: "Maggie", id: 'matthew-13-45', title: 'Matthew 13:45', book: 'Matthew', verse: "Matthew 13:45", text: "Again, the kingdom of heaven is like a merchant looking for fine pearls. When he found one of great value, he went away and sold everything he had and bought it.", fullText: 'Again, the kingdom of heaven is like a merchant looking for fine pearls. When he found one of great value, he went away and sold everything he had and bought it.' },
    { name: "Neil", id: 'jude-1-20', title: 'Jude 1:20', book: 'Jude', verse: "Jude 1:20", text: "But you, dear friends, by building yourselves up in your most holy faith and praying in the Holy Spirit...", fullText: 'But you, dear friends, by building yourselves up in your most holy faith and praying in the Holy Spirit, keep yourselves in God’s love as you wait for the mercy of our Lord Jesus Christ to bring you to eternal life.' },
    { name: "Noel", id: 'luke-2-10', title: 'Luke 2:10', book: 'Luke', verse: 'Luke 2:10', text: 'But the angel said to them, "Do not be afraid. I bring you good news that will cause great joy for all the people."', fullText: 'But the angel said to them, "Do not be afraid. I bring you good news that will cause great joy for all the people. Today in the town of David a Savior has been born to you; He is the Messiah, the Lord."' },
    { name: "Oliver", id: 'psalm-34-14', title: 'Psalm 34:14', book: 'Psalms', verse: "Psalm 34:14", text: "Turn from evil and do good; seek peace and pursue it.", fullText: 'Turn from evil and do good; seek peace and pursue it.' },
    { name: "Pamela", id: 'pamela-proverbs-16-24', title: 'Proverbs 16:24', book: 'Proverbs', verse: "Proverbs 16:24", text: 'Gracious words are a honeycomb, sweet to the soul and healing to the bones.', fullText: 'Gracious words are a honeycomb, sweet to the soul and healing to the bones.' },
    { name: "Patricia", id: 'romans-12-10', title: 'Romans 12:10', book: 'Romans', verse: "Romans 12:10", text: "Be devoted to one another in love. Honor one another above yourselves.", fullText: 'Be devoted to one another in love. Honor one another above yourselves. Never be lacking in zeal, but keep your spiritual fervor, serving the Lord.' },
    { name: "Peter", id: 'matthew-16-18', title: 'Matthew 16:18', book: 'Matthew', verse: "Matthew 16:18", text: "And I tell you that you are Peter, and on this rock I will build my church, and the gates of Hades will not overcome it.", fullText: 'And I tell you that you are Peter, and on this rock I will build my church, and the gates of Hades will not overcome it.' },
    { name: "Sara", id: 'sara-jeremiah-33-6', title: 'Jeremiah 33:6', book: 'Jeremiah', verse: "Jeremiah 33:6", text: "Nevertheless, I will bring health and healing to it; I will heal my people and will let them enjoy abundant peace and security.", fullText: 'Nevertheless, I will bring health and healing to it; I will heal my people and will let them enjoy abundant peace and security.' },
    { name: "Sarah", id: 'sarah-genesis-17-16', title: 'Genesis 17:16', book: 'Genesis', verse: "Genesis 17:16", text: "I will bless her so that she will be the mother of nations; kings of peoples will come from her.", fullText: 'And God said to Abraham, "As for Sarai your wife, you are no longer to call her Sarai; her name will be Sarah. I will bless her and will surely give you a son by her. I will bless her so that she will be the mother of nations; kings of peoples will come from her."' },
    { name: "Stacey", id: 'stacey-1-corinthians-15-58', title: '1 Corinthians 15:58', book: '1 Corinthians', verse: "1 Corinthians 15:58", text: 'Therefore, my dear brothers and sisters, stand firm. Let nothing move you. Always give yourselves fully to the work of the Lord...', fullText: 'Therefore, my dear brothers and sisters, stand firm. Let nothing move you. Always give yourselves fully to the work of the Lord, because you know that your labor in the Lord is not in vain.' },
    { name: "Stanley", id: 'stanley-isaiah-43-19', title: 'Isaiah 43:19', book: 'Isaiah', verse: 'Isaiah 43:19', text: 'See, I am doing a new thing! Now it springs up; do you not perceive it? I am making a way in the wilderness and streams in the wasteland.', fullText: 'See, I am doing a new thing! Now it springs up; do you not perceive it? I am making a way in the wilderness and streams in the wasteland.' },
    { name: "Suhsan", id: 'suhsan-psalm-119-105', title: 'Psalm 119:105', book: 'Psalms', verse: 'Psalm 119:105', text: 'Your word is a lamp for my feet, a light on my path.', fullText: 'Your word is a lamp for my feet, a light on my path.' },
    { name: "Susan", id: 'psalm-91-4', title: 'Psalm 91:4', book: 'Psalms', verse: "Psalm 91:4", text: "He will cover you with His feathers, and under His wings you will find refuge; His faithfulness will be your shield and rampart.", fullText: 'He will cover you with His feathers, and under His wings you will find refuge; His faithfulness will be your shield and rampart.' },
];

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
    const [finalPassageName, setFinalPassageName] = useState('Hold to Find Passage');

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
        setFinalPassageName('Hold to Find Passage');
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
                        <CardTitle className="font-headline text-3xl">Find Your Passage for Today</CardTitle>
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

    
