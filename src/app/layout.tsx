
import type { Metadata } from 'next';
import Image from 'next/image';
import { Toaster } from "@/components/ui/toaster"
import './globals.css';
import { FirebaseClientProvider } from '@/firebase';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import ConstellationBackground from '@/components/ConstellationBackground';
import Footer from '@/components/layout/Footer';

export const metadata: Metadata = {
  title: 'Palm Reading Club',
  description: 'The answer is in your hand.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const heroImage = PlaceHolderImages.find(p => p.id === 'hero-background');

  return (
    <html lang="en" className="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Belleza&family=Lato:ital,wght@0,300;0,400;0,700;1,300;1,400;1,700&family=Orbitron:wght@400..900&display=swap" rel="stylesheet" />
      </head>
      <body className="font-body antialiased min-h-screen flex flex-col">
        {heroImage && (
          <Image
            src={heroImage.imageUrl}
            alt={heroImage.description}
            fill
            className="object-cover z-[-2] opacity-40 fixed inset-0"
            data-ai-hint={heroImage.imageHint}
            priority
          />
        )}
        <ConstellationBackground />
        <FirebaseClientProvider>
          {/* This new div creates a scrollable container for the content */}
          <div className="absolute inset-0 overflow-y-auto">
            <div className="flex flex-col flex-grow relative z-10 min-h-full">
              <main className="flex-grow flex flex-col">
                {children}
              </main>
              <Footer />
            </div>
          </div>
          <Toaster />
        </FirebaseClientProvider>
      </body>
    </html>
  );
}
