
"use client";

import Header from '@/components/layout/Header';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Target, MessageSquare, BrainCircuit, Users, HandHeart, TrendingUp } from 'lucide-react';
import Link from 'next/link';

const FeatureCard = ({ icon: Icon, title, children }: { icon: React.ElementType, title: string, children: React.ReactNode }) => (
    <Card className="bg-card/50">
        <CardHeader className="flex flex-row items-center gap-4 space-y-0 pb-2">
            <div className="p-3 rounded-full bg-primary/20 text-primary">
                <Icon className="w-6 h-6" />
            </div>
            <CardTitle className="font-headline text-2xl">{title}</CardTitle>
        </CardHeader>
        <CardContent>
            <p className="text-lg text-foreground/80">{children}</p>
        </CardContent>
    </Card>
);

export default function PitchDeckPage() {
  return (
    <>
      <Header />
      <main className="flex-grow container mx-auto px-4 py-8 md:py-16">
        <div className="max-w-4xl mx-auto space-y-12">

            <section className="text-center">
                <h1 className="font-headline text-5xl md:text-6xl text-primary">Vision for the Digital Flock</h1>
                <p className="mt-4 text-2xl text-foreground/80 font-serif">
                    A New Paradigm for Ministry, Engagement, and Stewardship
                </p>
            </section>
            
            <Card className="bg-card p-4 md:p-8 rounded-2xl shadow-xl border">
                <CardHeader>
                    <div className="flex items-center gap-3">
                        <Target className="w-8 h-8 text-destructive" />
                        <CardTitle className="font-headline text-4xl">The Modern Ministry Challenge</CardTitle>
                    </div>
                </CardHeader>
                <CardContent className="prose dark:prose-invert max-w-none font-serif space-y-4 text-xl">
                    <p>In a world of digital noise, how does a church maintain a deep, personal connection with its congregation throughout the week? How do we move beyond a Sunday sermon and foster a daily habit of faith and reflection?</p>
                    <p>Furthermore, how do we approach the vital topic of <strong className="text-accent">stewardship and tithing</strong>? Traditional appeals can sometimes feel transactional or fall on ears that are not spiritually prepared to hear the message. The result is often disengagement, not joyful giving.</p>
                </CardContent>
            </Card>

            <Card className="bg-card p-4 md:p-8 rounded-2xl shadow-xl border">
                 <CardHeader>
                    <div className="flex items-center gap-3">
                        <MessageSquare className="w-8 h-8 text-primary" />
                        <CardTitle className="font-headline text-4xl">Our Vision: From Reflection to Relationship</CardTitle>
                    </div>
                </CardHeader>
                <CardContent className="prose dark:prose-invert max-w-none font-serif space-y-4 text-xl">
                    <p>The Psalm Reading Club is more than a simple app; it is a sophisticated <strong className="text-accent">digital ministry engine</strong> disguised as a delightful, personal, and contemplative experience.</p>
                    <p>We believe the best way to open a heart to stewardship is to first feed the soul. By providing a beautiful, private space for daily scripture reflection, we help cultivate a spiritual habit. This consistent, positive engagement builds a foundation of trust and prepares the heart, making the conversation about giving a natural extension of a user's faith journey, not an interruption.</p>
                </CardContent>
            </Card>

            <div className="space-y-8">
                <h2 className="text-center font-headline text-4xl text-primary">The Core Principles</h2>
                <div className="grid md:grid-cols-2 gap-6">
                    <FeatureCard icon={HandHeart} title="Lead with Spiritual Value">
                        We provide a genuine tool for prayer and reflection first. The "ask" for stewardship is secondary and contextual, emerging naturally from a place of spiritual fullness.
                    </FeatureCard>
                    <FeatureCard icon={TrendingUp} title="The Endowment Effect">
                        Users invest their personal thoughts and reflections, co-creating their journey. This investment makes them value the experience more, increasing engagement and receptiveness to the church's mission.
                    </FeatureCard>
                    <FeatureCard icon={BrainCircuit} title="Rewarding Spiritual Habits">
                        After every reflection, the AI provides immediate, compassionate feedback. This creates a tight, satisfying loop that encourages a daily return to scripture and a deeper connection with the church.
                    </FeatureCard>
                     <FeatureCard icon={Users} title="From Data to Discipleship">
                        The journey provides invaluable (and private) insight into what is on the congregation's heart. This allows for more empathetic and effective ministry, both online and offline.
                    </FeatureCard>
                </div>
            </div>

            <Card className="bg-card p-4 md:p-8 rounded-2xl shadow-xl border">
                 <CardHeader>
                    <div className="flex items-center gap-3">
                        <MessageSquare className="w-8 h-8 text-primary" />
                        <CardTitle className="font-headline text-4xl">The Go-To-Market Strategy</CardTitle>
                    </div>
                </CardHeader>
                <CardContent className="prose dark:prose-invert max-w-none font-serif space-y-4 text-xl">
                    <p>Our strategy is detailed in our internal document, <strong className="text-accent">"A Modern Shepherd's Guide to Digital Ministry."</strong> This guide explains how churches can partner with us to deploy a customized version of this application for their own congregations.</p>
                    <p>By sponsoring the platform, a church gains a powerful tool to nurture its digital flock, foster spiritual growth, and seamlessly integrate stewardship into the daily lives of its members. It transforms the collection of tithes from a weekly administrative task into an ongoing act of joyful, spiritually-motivated worship.</p>
                    <p className="text-base_italic">For more details, please see our formal <Link href="/docs/go-to-market-strategy.md" className="text-primary underline" target="_blank">Go-To-Market Strategy document</Link>.</p>
                </CardContent>
            </Card>

        </div>
      </main>
    </>
  );
}
