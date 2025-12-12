
'use client';

import Image from 'next/image';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import Header from '@/components/layout/Header';
import ImageUploader from '@/components/home/ImageUploader';
import { GlowingCard } from '@/components/ui/glowing-card';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Hand, Map, Route } from 'lucide-react';
import LiveDateTime from '@/components/home/LiveDateTime';

export default function Home() {
  return (
    <>
      <Header />
      <div className="container mx-auto px-4 py-8 md:py-16 flex flex-col items-center justify-center flex-grow gap-8">
        <GlowingCard className="w-full max-w-5xl">
          <Card className="relative text-center rounded-xl overflow-hidden p-8 bg-transparent border-0 shadow-xl">
            <CardHeader className="flex flex-col items-center text-center">
              <div className="relative z-10 max-w-3xl mx-auto">
                <LiveDateTime />
                <h2 className="font-headline text-4xl md:text-5xl font-bold mb-2">
                  Your Free Daily Palm Reading
                </h2>
                <h4 className="text-lg md:text-xl text-foreground/80 mt-2">
                  The answer is in your hand. A new destiny awaits every day.
                </h4>
              </div>
              <div className="mt-8 w-full">
                <ImageUploader />
              </div>
            </CardHeader>
          </Card>
        </GlowingCard>

        <div className="w-full max-w-5xl grid md:grid-cols-2 gap-8 text-center">
          <Card className="bg-card/50">
            <CardHeader>
              <div className="flex items-center justify-center gap-3">
                <Map className="w-8 h-8 text-primary" />
                <CardTitle className="font-headline text-3xl">The Left Hand</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-lg text-muted-foreground">
                This is the map you were born with. It reveals your innate potential, natural talents, and your private, inner world. Choose this hand to explore the journey your soul was destined for.
              </p>
            </CardContent>
          </Card>
          <Card className="bg-card/50">
            <CardHeader>
              <div className="flex items-center justify-center gap-3">
                <Route className="w-8 h-8 text-accent" />
                <CardTitle className="font-headline text-3xl">The Right Hand</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-lg text-muted-foreground">
                This is the path you are currently paving. It shows your actions, worldly achievements, and how you express your potential in the world. Choose this hand to understand the story you are actively writing.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  );
}
