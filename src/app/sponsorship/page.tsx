
"use client";

import Header from '@/components/layout/Header';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Users, Wifi, HeartHandshake, MessageCircle, Church } from 'lucide-react';
import { Button } from '@/components/ui/button';

const FeatureCard = ({ icon: Icon, title, children }: { icon: React.ElementType, title: string, children: React.ReactNode }) => (
    <Card className="bg-card/50 h-full">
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
  const mailtoHref = "mailto:gwen@evecount.com?subject=Inquiry about Psalm Reading Club&body=Hello,%0D%0A%0D%0AI am interested in learning more about:%0D%0A%0D%0A- Adopting this platform for my church%0D%0A- Sponsoring a local congregation%0D%0A- Volunteering opportunities%0D%0A- Other ways to support your mission%0D%0A%0D%0AThank you.";

  return (
    <>
      <Header />
      <main className="flex-grow container mx-auto px-4 py-8 md:py-16">
        <div className="max-w-4xl mx-auto space-y-12">

            <section className="text-center">
                <h1 className="font-headline text-5xl md:text-6xl text-primary">A Gift for Your Congregation</h1>
                <p className="mt-4 text-2xl text-foreground/80 font-serif">
                    A New Way to Nurture and Bless Your Community
                </p>
            </section>
            
            <Card className="bg-card p-4 md:p-8 rounded-2xl shadow-xl border">
                <CardHeader>
                    <CardTitle className="font-headline text-4xl">The Challenge of Sharing</CardTitle>
                </CardHeader>
                <CardContent className="prose dark:prose-invert max-w-none font-serif space-y-4 text-xl">
                    <p>In our increasingly digital world, we are more connected yet often more isolated. We are busy, far apart, and the very meaning of "sharing" has been reshaped by social media into something that often lacks true connection.</p>
                    <p>When a friend is in need or a family member is distant, how do we give them a true gift of comfort? This platform was created to bridge that gap. It offers a way to share a moment of peace and scripture, returning the act of sharing to its original roots: an act of genuine giving, from one heart to another.</p>
                </CardContent>
            </Card>

            <div className="space-y-8">
                <h2 className="text-center font-headline text-4xl text-primary">Two Paths of Partnership</h2>
                <div className="grid md:grid-cols-2 gap-6">
                    <FeatureCard icon={HeartHandshake} title="For Patrons: Bless a Flock">
                        As a local supporter, you can give back in a uniquely meaningful way by sponsoring a congregation. Your gift provides a beautiful, private, and ad-free space for a local church to find daily reflection and peace, associating your name with a message of hope.
                    </FeatureCard>
                    <FeatureCard icon={Church} title="For Churches: Nurture Your Flock">
                        Provide your members with a powerful tool for daily discipleship. The platform can be customized for your church, offering a private sanctuary for reflection that strengthens mid-week engagement and reinforces your ministry's message.
                    </FeatureCard>
                </div>
            </div>

            <Card className="bg-card p-4 md:p-8 rounded-2xl shadow-xl border">
                 <CardHeader>
                    <CardTitle className="font-headline text-4xl">Our Vision: A Digital Sanctuary</CardTitle>
                </CardHeader>
                <CardContent className="prose dark:prose-invert max-w-none font-serif space-y-4 text-xl">
                    <p>We believe in the power of daily reflection. The Psalm Reading Club offers a unique opportunity to provide a beautiful, private, and ad-free space for a local church or faith community to find peace.</p>
                    <p>For sponsoring patrons, your support is acknowledged with a simple, elegant message, such as "Today's moment of peace is a gift from [Your Name/Organization]." This allows you to build authentic goodwill by supporting the spiritual well-being of your neighbors.</p>
                    <p>For churches, we want to be your partner in ministry. We offer this platform as a tool to help you serve your congregation in the digital space.</p>
                </CardContent>
            </Card>

            <Card className="bg-card p-4 md:p-8 rounded-2xl shadow-xl border text-center">
                 <CardHeader>
                    <CardTitle className="font-headline text-4xl">Get in Touch</CardTitle>
                    <CardDescription className="text-xl font-serif">
                        Whether you are a church leader interested in adopting this platform or a local patron who wishes to sponsor a congregation, we would love to hear from you.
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
