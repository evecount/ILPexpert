
"use client";

import Header from '@/components/layout/Header';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Users, Wifi, HeartHandshake, MessageCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';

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
  const mailtoHref = "mailto:gwen@evecount.com?subject=Inquiry about Psalm Reading Club&body=Hello,%0D%0A%0D%0AI would like to inquire about:%0D%0A%0D%0A- Sponsoring a congregation%0D%0A- Volunteering opportunities%0D%0A- Other ways to support your mission%0D%0A%0D%0AThank you.";

  return (
    <>
      <Header />
      <main className="flex-grow container mx-auto px-4 py-8 md:py-16">
        <div className="max-w-4xl mx-auto space-y-12">

            <section className="text-center">
                <h1 className="font-headline text-5xl md:text-6xl text-primary">Sponsor a Congregation</h1>
                <p className="mt-4 text-2xl text-foreground/80 font-serif">
                    A New Way to Bless Your Community
                </p>
            </section>
            
            <Card className="bg-card p-4 md:p-8 rounded-2xl shadow-xl border">
                <CardHeader>
                    <CardTitle className="font-headline text-4xl">The Challenge of Sharing</CardTitle>
                </CardHeader>
                <CardContent className="prose dark:prose-invert max-w-none font-serif space-y-4 text-xl">
                    <p>In our increasingly digital and often isolated world, the simple act of sharing a word of comfort can feel difficult. How do we offer a moment of peace to a friend who is far away? How do we connect with our communities in a way that feels genuine and heartfelt?</p>
                    <p>At the same time, communities of faith are finding new life online. Digital congregations and small groups are forming, creating vital spaces for connection and spiritual growth that transcend physical distance.</p>
                </CardContent>
            </Card>

            <Card className="bg-card p-4 md:p-8 rounded-2xl shadow-xl border">
                 <CardHeader>
                    <div className="flex items-center gap-3">
                        <HeartHandshake className="w-8 h-8 text-primary" />
                        <CardTitle className="font-headline text-4xl">Our Vision: Bless a Flock</CardTitle>
                    </div>
                </CardHeader>
                <CardContent className="prose dark:prose-invert max-w-none font-serif space-y-4 text-xl">
                    <p>We believe local patrons are the pillars of our communities. The Psalm Reading Club offers a unique opportunity for supporters to give back in a meaningful way by "sponsoring a congregation."</p>
                    <p>Instead of a typical promotion, this is an act of blessing. Your sponsorship provides a beautiful, private, and ad-free space for a local church or faith community to find daily reflection and peace. It's a way to show your support for the spiritual well-being of your neighbors, associating your name with a message of hope and comfort.</p>
                </CardContent>
            </Card>

            <div className="space-y-8">
                <h2 className="text-center font-headline text-4xl text-primary">How It Works</h2>
                <div className="grid md:grid-cols-2 gap-6">
                    <FeatureCard icon={Users} title="Choose a Community">
                        You can nominate a specific local church or faith-based organization that you wish to support.
                    </FeatureCard>
                    <FeatureCard icon={Wifi} title="Provide a Digital Sanctuary">
                        Your sponsorship provides the community with a customized, ad-free version of the Psalm Reading Club for their members.
                    </FeatureCard>
                     <FeatureCard icon={MessageCircle} title="A Gentle Acknowledgment">
                        Your support is acknowledged with a simple, elegant message, such as "Today's moment of peace is a gift from [Your Name/Organization]."
                    </FeatureCard>
                    <FeatureCard icon={HeartHandshake} title="Build Authentic Connection">
                        Connect with your community on a deeper level, building goodwill and demonstrating a commitment to shared values.
                    </FeatureCard>
                </div>
            </div>

            <Card className="bg-card p-4 md:p-8 rounded-2xl shadow-xl border text-center">
                 <CardHeader>
                    <CardTitle className="font-headline text-4xl">Get in Touch</CardTitle>
                    <CardDescription className="text-xl font-serif">
                        If you believe in the power of community and would like to learn more about sponsoring a congregation, we would love to hear from you.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <Button asChild size="lg" className="text-lg">
                        <a href={mailtoHref}>
                            Contact Us
                        </a>
                    </Button>
                </CardContent>
            </Card>

        </div>
      </main>
    </>
  );
}
