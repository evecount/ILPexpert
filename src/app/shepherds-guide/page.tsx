
"use client";

import Header from '@/components/layout/Header';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Scroll, Network, Rocket, Users, HeartHandshake, Briefcase, DollarSign } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';

export default function ShepherdsGuidePage() {
  return (
    <>
      <Header />
      <main className="flex-grow container mx-auto px-4 py-8 md:py-16">
        <div className="max-w-4xl mx-auto space-y-12">

            <section className="text-center border-b pb-8">
                <h1 className="font-headline text-5xl md:text-6xl text-primary">A Modern Shepherd's Guide to Digital Ministry</h1>
                <p className="mt-4 text-2xl text-foreground/80 font-serif">
                    The Go-To-Market Strategy for the Psalm Reading Club Platform
                </p>
            </section>
            
            <Card className="bg-card p-4 md:p-8 rounded-2xl shadow-xl border">
                <CardHeader>
                    <CardTitle className="font-headline text-4xl">The Problem: A Disconnected Digital Flock</CardTitle>
                </CardHeader>
                <CardContent className="prose dark:prose-invert max-w-none font-serif space-y-4 text-xl">
                    <p>In today's digital landscape, churches face two fundamental challenges:</p>
                    <div className="grid md:grid-cols-2 gap-x-8 gap-y-4">
                        <div className="p-4 rounded-lg bg-background">
                            <h3 className="font-sans font-bold text-primary text-2xl">Mid-Week Engagement</h3>
                            <p>How do you keep the congregation connected to the church's mission and to their own faith journey beyond the Sunday service? Social media and email newsletters are fleeting and struggle to create deep, personal engagement.</p>
                        </div>
                        <div className="p-4 rounded-lg bg-background">
                            <h3 className="font-sans font-bold text-primary text-2xl">The Stewardship Conversation</h3>
                             <p>How do you talk about tithing in a way that feels spiritually fulfilling, not like a corporate fundraiser? Traditional appeals can feel disconnected from an individual's personal faith walk.</p>
                        </div>
                    </div>
                </CardContent>
            </Card>

            <Card className="bg-card p-4 md:p-8 rounded-2xl shadow-xl border">
                 <CardHeader>
                    <CardTitle className="font-headline text-4xl">The Solution: A Digital Tool for Daily Discipleship</CardTitle>
                </CardHeader>
                <CardContent className="prose dark:prose-invert max-w-none font-serif space-y-4 text-xl">
                    <p>The Psalm Reading Club is not just an app; it's a <strong>Digital Ministry Platform</strong>. We partner with churches to provide a white-labeled version of the application, customized with the church's branding and messaging.</p>
                    <p>This provides the church with a powerful tool to place in the hands of every member, transforming their smartphone into a sanctuary for daily reflection.</p>
                    
                    <h3 className="font-headline text-3xl text-accent mt-6">How It Works: The "Nurture & Invite" Funnel</h3>
                    <p>Our model is built on a "Value-First" principle. We help the church nurture the user's spirit before ever inviting them to give.</p>
                    <ol className="space-y-4">
                        <li>
                            <strong className="font-sans">Daily Engagement & Spiritual Nurturing:</strong> The app encourages a daily habit of opening scripture and having a private, compassionate dialogue with a "wise guide" AI. This consistent, positive interaction builds a deep sense of connection and trust.
                        </li>
                        <li>
                            <strong className="font-sans">The Seamless Bridge to Stewardship:</strong> After a user completes a fulfilling reflection, the app can present a gentle, contextual message. For example: <br/><em className="block my-2 p-4 bg-muted/50 rounded-lg not-italic">"We're so glad this space could provide a moment of peace for you today... It's the faithful stewardship of our members that makes tools like this possible. If you feel moved to support our shared mission, you can give here."</em>
                        </li>
                    </ol>
                    <p>The invitation to give becomes a natural extension of the spiritual value the user has just received, reframing tithing as an act of gratitude.</p>
                </CardContent>
            </Card>

            <Card className="bg-card p-4 md:p-8 rounded-2xl shadow-xl border">
                <CardHeader>
                    <CardTitle className="font-headline text-4xl text-center">A Partnership in Ministry: The Business Model</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="grid md:grid-cols-2 gap-6 text-left">
                        <div className="p-6 rounded-lg bg-background border">
                            <h3 className="font-headline text-2xl flex items-center gap-2"><Briefcase className="w-6 h-6 text-primary"/>SaaS Licensing Model</h3>
                            <p className="text-lg text-foreground/80 mt-2">A simple monthly or annual licensing fee based on congregation size. This is a straightforward way to provide the app as a free gift to all members.</p>
                        </div>
                        <div className="p-6 rounded-lg bg-background border">
                             <h3 className="font-headline text-2xl flex items-center gap-2"><DollarSign className="w-6 h-6 text-primary"/>Stewardship as a Service</h3>
                             <p className="text-lg text-foreground/80 mt-2">The church offers the app for a small, optional monthly subscription (e.g., $5/month), positioned as a modern form of recurring tithing. This creates a sustainable, passive income stream for the church's digital ministry.</p>
                        </div>
                    </div>
                     <div className="text-center p-4 rounded-lg bg-background border">
                         <h3 className="font-headline text-2xl flex items-center gap-2 justify-center"><HeartHandshake className="w-6 h-6 text-primary"/>Partnership Inclusions</h3>
                         <div className="flex flex-wrap justify-center gap-4 mt-4">
                            <Badge variant="secondary" className="text-md">App Customization & Branding</Badge>
                            <Badge variant="secondary" className="text-md">Giving Platform Integration</Badge>
                            <Badge variant="secondary" className="text-md">Anonymous Engagement Analytics</Badge>
                         </div>
                    </div>
                </CardContent>
            </Card>

            <Card className="bg-card p-4 md:p-8 rounded-2xl shadow-xl border">
                 <CardHeader>
                    <CardTitle className="font-headline text-4xl">Future Enhancements: A Deeper Partnership</CardTitle>
                    <CardDescription className="text-xl font-serif">This platform is designed to evolve. We envision a future where the partnership deepens through powerful new integrations.</CardDescription>
                </CardHeader>
                <CardContent className="grid md:grid-cols-3 gap-6 text-center">
                    <div className="space-y-2">
                        <Scroll className="w-10 h-10 mx-auto text-primary" />
                        <h3 className="font-headline text-2xl">Sermon Integration</h3>
                        <p className="text-lg text-foreground/80">Pastors can upload sermon transcripts, and the AI will reference them in reflections to create a seamless Sunday-to-Monday experience.</p>
                    </div>
                    <div className="space-y-2">
                        <Network className="w-10 h-10 mx-auto text-primary" />
                        <h3 className="font-headline text-2xl">Community Connection</h3>
                        <p className="text-lg text-foreground/80">The app can become a hub for event reminders, livestream links, and small group announcements, keeping the flock connected.</p>
                    </div>
                    <div className="space-y-2">
                        <Users className="w-10 h-10 mx-auto text-primary" />
                        <h3 className="font-headline text-2xl">Custom Reflection Tracks</h3>
                        <p className="text-lg text-foreground/80">Leaders can create guided reflection series for seasons like Advent or for specific small group studies.</p>
                    </div>
                </CardContent>
            </Card>

             <Card className="bg-card p-4 md:p-8 rounded-2xl shadow-xl border">
                 <CardHeader>
                    <CardTitle className="font-headline text-4xl text-center">Conclusion</CardTitle>
                </CardHeader>
                <CardContent className="prose dark:prose-invert max-w-none font-serif text-xl text-center">
                    <p>By partnering with us, churches are not just buying an app. They are investing in a modern, effective, and deeply respectful system for digital discipleship. We help them grow their digital flock, foster a culture of daily spiritual engagement, and build a foundation for joyful, sustainable stewardship.</p>
                </CardContent>
            </Card>

        </div>
      </main>
    </>
  );
}
