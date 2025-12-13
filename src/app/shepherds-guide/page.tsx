
"use client";

import Header from '@/components/layout/Header';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { DollarSign, Network, Rocket } from 'lucide-react';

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
                    <ol>
                        <li><strong>Mid-Week Engagement:</strong> How do you keep the congregation connected to the church's mission and to their own faith journey beyond the Sunday service? Social media posts and email newsletters are fleeting and struggle to create deep, personal engagement.</li>
                        <li><strong>The Stewardship Conversation:</strong> How do you talk about tithing and financial stewardship in a way that feels spiritually fulfilling and not like a corporate fundraising campaign? Traditional appeals can feel disconnected from an individual's personal faith walk.</li>
                    </ol>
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
                    <ol>
                        <li>
                            <strong>Daily Engagement & Spiritual Nurturing:</strong> The app encourages a daily habit of opening scripture and having a private, compassionate dialogue with a "wise guide" AI. This consistent, positive interaction builds a deep sense of connection and trust.
                        </li>
                        <li>
                            <strong>The Seamless Bridge to Stewardship:</strong> After a user has completed a fulfilling reflection, the app can present a gentle, contextual message from the pastor. For example: <br/><em>"We're so glad this space could provide a moment of peace for you today... It's the faithful stewardship of our members that makes tools like this possible. If you feel moved to support our shared mission, you can give here."</em>
                        </li>
                    </ol>
                    <p>The invitation to give becomes a natural extension of the spiritual value the user has just received, reframing tithing as an act of gratitude.</p>
                </CardContent>
            </Card>

            <div className="space-y-8">
                <h2 className="text-center font-headline text-4xl text-primary">The Business Model: A Partnership in Ministry</h2>
                <div className="grid md:grid-cols-3 gap-6 text-center">
                    <Card className="bg-card/50 p-6">
                        <DollarSign className="w-10 h-10 mx-auto text-primary mb-2" />
                        <h3 className="font-headline text-2xl">Licensing Fee</h3>
                        <p className="text-lg text-foreground/80">Churches pay a monthly or annual fee based on congregation size, which includes white-labeling and customization.</p>
                    </Card>
                    <Card className="bg-card/50 p-6">
                        <Network className="w-10 h-10 mx-auto text-primary mb-2" />
                        <h3 className="font-headline text-2xl">Stewardship Integration</h3>
                        <p className="text-lg text-foreground/80">We integrate the "Give Now" button directly with the church's existing online giving platform (e.g., Pushpay, Tithe.ly).</p>
                    </Card>
                    <Card className="bg-card/50 p-6">
                        <Rocket className="w-10 h-10 mx-auto text-primary mb-2" />
                        <h3 className="font-headline text-2xl">Future Enhancements</h3>
                        <p className="text-lg text-foreground/80">The partnership deepens with future integrations like sermon uploads, community alerts, and custom reflection tracks.</p>
                    </Card>
                </div>
            </div>

             <Card className="bg-card p-4 md:p-8 rounded-2xl shadow-xl border">
                 <CardHeader>
                    <CardTitle className="font-headline text-4xl">Conclusion</CardTitle>
                </CardHeader>
                <CardContent className="prose dark:prose-invert max-w-none font-serif space-y-4 text-xl">
                    <p>By partnering with us, churches are not just buying an app. They are investing in a modern, effective, and deeply respectful system for digital discipleship. We help them grow their digital flock, foster a culture of daily spiritual engagement, and build a foundation for joyful, sustainable stewardship.</p>
                </CardContent>
            </Card>

        </div>
      </main>
    </>
  );
}
