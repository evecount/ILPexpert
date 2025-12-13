
"use client";

import Header from '@/components/layout/Header';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Target, MessageSquare, BrainCircuit, Handshake } from 'lucide-react';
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

export default function SponsorshipPage() {
  return (
    <>
      <Header />
      <main className="flex-grow container mx-auto px-4 py-8 md:py-16">
        <div className="max-w-4xl mx-auto space-y-12">

            <section className="text-center">
                <h1 className="font-headline text-5xl md:text-6xl text-primary">A New Philosophy for Connection</h1>
                <p className="mt-4 text-2xl text-foreground/80 font-serif">
                    From Cold Leads to Warm Conversations
                </p>
            </section>
            
            <Card className="bg-card p-4 md:p-8 rounded-2xl shadow-xl border">
                <CardHeader>
                    <CardTitle className="font-headline text-4xl">The Problem with "Leads"</CardTitle>
                </CardHeader>
                <CardContent className="prose dark:prose-invert max-w-none font-serif space-y-4 text-xl">
                    <p>For too long, the process of connecting professionals with potential clients has been cold and transactional. We ask for a name, an email, a phone number. We reduce complex human beings with unique dreams and ambitions into a row on a spreadsheet.</p>
                    <p>This approach is broken. It yields low-quality engagement and forces professionals into the role of salespeople, not trusted advisors.</p>
                </CardContent>
            </Card>

            <Card className="bg-card p-4 md:p-8 rounded-2xl shadow-xl border">
                 <CardHeader>
                    <div className="flex items-center gap-3">
                        <MessageSquare className="w-8 h-8 text-primary" />
                        <CardTitle className="font-headline text-4xl">Our Solution: The Value-First Funnel</CardTitle>
                    </div>
                </CardHeader>
                <CardContent className="prose dark:prose-invert max-w-none font-serif space-y-4 text-xl">
                    <p>The Psalm Reading Club is more than a simple app; it is a sophisticated <strong className="text-accent">client acquisition and qualification engine</strong> wrapped in a delightful, personal, and contemplative experience.</p>
                    <p>We lead with genuine entertainment and insight. By wrapping "Know Your Customer" (KYC) principles in a journey of self-discovery, we transform a boring form-fill into an act of personal reflection. It is purpose-built for <strong className="text-accent">relationship-driven fields where understanding a client's lifestyle and aspirations is key.</strong></p>
                    <p>The "ask" for a consultation is secondary and contextual, emerging naturally after we have provided real value.</p>
                </CardContent>
            </Card>

            <div className="space-y-8">
                <h2 className="text-center font-headline text-4xl text-primary">Why It Works</h2>
                <div className="grid md:grid-cols-2 gap-6">
                    <FeatureCard icon={BrainCircuit} title="Rewarding Journey">
                        Instead of a tedious form, the user is guided through a rewarding, interactive journey. Machine learning provides immediate, insightful feedback that encourages completion.
                    </FeatureCard>
                    <FeatureCard icon={Target} title="Pre-Qualified Insight">
                        The journey gathers rich, contextual data about the user's mindset, life stage, and financial personality, providing sponsors with an unprecedented level of insight before the first call.
                    </FeatureCard>
                </div>
            </div>

            <Card className="bg-card p-4 md:p-8 rounded-2xl shadow-xl border">
                 <CardHeader>
                    <div className="flex items-center gap-3">
                        <Handshake className="w-8 h-8 text-primary" />
                        <CardTitle className="font-headline text-4xl">Become a Partner</CardTitle>
                    </div>
                </CardHeader>
                <CardContent className="prose dark:prose-invert max-w-none font-serif space-y-4 text-xl">
                    <p>This platform can be adapted for both <strong className="text-accent">Financial Services Professionals</strong> and <strong className="text-accent">Faith-Based Organizations</strong>. We offer partnership opportunities to integrate your brand and connect you with a pre-engaged audience.</p>
                    <p>If you believe in building relationships based on insight and understanding, we would love to talk to you.</p>
                     <p>
                        Learn more about our vision for <Link href="/pitch-deck" className="text-primary underline">church partnerships</Link> or contact us to discuss opportunities in the financial sector.
                    </p>
                </CardContent>
            </Card>

        </div>
      </main>
    </>
  );
}
