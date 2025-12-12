import Image from 'next/image';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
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
    <div className="flex flex-col min-h-screen">
      <Header />
      <main className="flex-grow container mx-auto px-4 py-8 md:py-16">
        <GlowingCard className="mb-12">
          <Card className="relative text-center rounded-xl overflow-hidden p-8 min-h-[300px] flex items-center justify-center bg-transparent border-0 shadow-xl">
            <CardHeader className="flex flex-col items-center text-center">
              <div className="relative z-10 max-w-3xl mx-auto">
                <p className="font-headline text-accent md:text-xl mb-2">{today}</p>
                <h1 className="font-headline text-4xl md:text-6xl font-bold mb-4 tracking-wider">
                  Your Free Daily Reading
                </h1>
                <p className="text-lg md:text-xl text-foreground/80">
                  Cross the digital threshold and let our AI mystic gaze into your palm. A new destiny awaits every day. Upload an image to begin.
                </p>
              </div>
            </CardHeader>
          </Card>
        </GlowingCard>

        <GlowingCard>
          <CardContent className="p-0 rounded-lg">
            <ImageUploader />
          </CardContent>
        </GlowingCard>
      </main>
      <Footer />
    </div>
  );
}
