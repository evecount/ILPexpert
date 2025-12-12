
import Image from 'next/image';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import Header from '@/components/layout/Header';
import ImageUploader from '@/components/home/ImageUploader';
import { GlowingCard } from '@/components/ui/glowing-card';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Hand } from 'lucide-react';

export default function Home() {
  const today = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <>
      <Header />
      <div className="container mx-auto px-4 py-8 md:py-16">
        <GlowingCard className="mb-12">
          <Card className="relative text-center rounded-xl overflow-hidden p-8 min-h-[400px] flex items-center justify-center bg-transparent border-0 shadow-xl">
            <CardHeader className="flex flex-col items-center text-center">
              <div className="relative z-10 max-w-3xl mx-auto">
                <h1 className="font-display text-accent text-5xl md:text-7xl mb-4 tracking-widest uppercase">
                  {today}
                </h1>
                <h2 className="font-headline text-4xl md:text-5xl font-bold mb-4">
                  Your Free Daily Palm Reading
                </h2>
                <h4 className="text-lg md:text-xl text-foreground/80 mt-4">
                  Cross the digital threshold and chart the path of your future. A new destiny awaits every day. Upload an image to begin.
                </h4>
              </div>
            </CardHeader>
          </Card>
        </GlowingCard>

        <GlowingCard>
          <ImageUploader />
        </GlowingCard>
      </div>
    </>
  );
}
