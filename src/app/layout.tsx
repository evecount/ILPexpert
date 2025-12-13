
import type { Metadata } from 'next';
import Image from 'next/image';
import { Toaster } from "@/components/ui/toaster"
import './globals.css';
import { FirebaseClientProvider } from '@/firebase';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import Footer from '@/components/layout/Footer';
import { cn } from '@/lib/utils';

const AppName = "Psalm Reading Club";
const AppDescription = "A private, personal space for spiritual reflection and contemplative prayer, powered by compassionate AI.";
const AppURL = "https://www.psalmreading.club";


export const metadata: Metadata = {
  applicationName: AppName,
  title: {
    default: `${AppName} - A Space for Reflection`,
    template: `%s | ${AppName}`,
  },
  description: AppDescription,
  keywords: [
    "psalm reading",
    "reflection",
    "prayer",
    "spirituality",
    "AI",
    "generative AI",
    "meditation",
    "journal",
    "faith",
    "Christianity"
  ],
  authors: [{ name: "A Loving Child" }],
  creator: "A Loving Child",
  publisher: "A Loving Child",
  metadataBase: new URL(AppURL),
  openGraph: {
    type: "website",
    url: AppURL,
    title: AppName,
    description: AppDescription,
    siteName: AppName,
    images: [{
      url: "/og-image.png",
    }],
  },
  twitter: {
    card: "summary_large_image",
    title: AppName,
    description: AppDescription,
    images: ["/twitter-image.png"], 
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const heroImage = PlaceHolderImages.find(p => p.id === 'hero-background');

  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Belleza&family=Lato:ital,wght@0,300;0,400;0,700;1,300;1,400;1,700&display=swap" rel="stylesheet" />
        <link href="https://fonts.googleapis.com/css2?family=Literata:ital,opsz,wght@0,7..72,200..900;1,7..72,200..900&display=swap" rel="stylesheet" />
      </head>
      <body className={cn("font-serif antialiased h-screen w-screen overflow-hidden")}>
        {heroImage && (
          <div className="fixed inset-0 z-[-1] w-screen h-screen">
            <Image
              src={heroImage.imageUrl}
              alt={heroImage.description}
              fill
              className={cn("object-cover", "animate-fade-in-nebula")}
              data-ai-hint={heroImage.imageHint}
              priority
            />
          </div>
        )}
        <FirebaseClientProvider>
          <div className="h-full w-full overflow-y-auto bg-background/70 backdrop-blur-sm">
            <div className="flex flex-col min-h-full animate-fade-in-content">
                {children}
              <Footer />
            </div>
          </div>
          <Toaster />
        </FirebaseClientProvider>
      </body>
    </html>
  );
}
