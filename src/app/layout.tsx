
import type { Metadata } from 'next';
import Image from 'next/image';
import { Toaster } from "@/components/ui/toaster"
import './globals.css';
import { FirebaseClientProvider } from '@/firebase';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import ConstellationBackground from '@/components/ConstellationBackground';
import Footer from '@/components/layout/Footer';
import { cn } from '@/lib/utils';

const AppName = "Palm Reading Club";
const AppDescription = "A sophisticated client acquisition engine disguised as a delightful, personal, and magical palm reading experience. Turn data into dialogue and capture imaginations, not just leads.";
const AppURL = "https://www.palmreadingclub.com";


export const metadata: Metadata = {
  applicationName: AppName,
  title: {
    default: `${AppName} - The Answer Is In Your Hands`,
    template: `%s | ${AppName}`,
  },
  description: AppDescription,
  keywords: [
    "palm reading",
    "palmistry",
    "AI",
    "generative AI",
    "financial planning",
    "lead generation",
    "client acquisition",
    "KYC",
    "Know Your Customer",
    "self-discovery",
    "astrology",
    "narrative",
    "behavioral science",
    "Singapore",
    "financial advisor",
    "wealth management",
    "insurtech",
    "fintech"
  ],
  authors: [{ name: "Eve Count Pte Ltd" }],
  creator: "Eve Count Pte Ltd",
  publisher: "Eve Count Pte Ltd",
  metadataBase: new URL(AppURL),
  openGraph: {
    type: "website",
    url: AppURL,
    title: AppName,
    description: AppDescription,
    siteName: AppName,
    images: [{
      url: "/og-image.png", // Recommended: Create a 1200x630 image and place it in /public
    }],
  },
  twitter: {
    card: "summary_large_image",
    title: AppName,
    description: AppDescription,
    images: ["/twitter-image.png"], // Recommended: Create a 1200x600 image and place it in /public
    creator: "@YourTwitterHandle", // Optional: Replace with your Twitter handle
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
    <html lang="en" className="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Belleza&family=Lato:ital,wght@0,300;0,400;0,700;1,300;1,400;1,700&family=Orbitron:wght@400..900&display=swap" rel="stylesheet" />
      </head>
      <body className={cn("font-body antialiased h-screen w-screen overflow-hidden", "animate-fade-in-content")}>
        {heroImage && (
          <Image
            src={heroImage.imageUrl}
            alt={heroImage.description}
            fill
            className={cn("object-cover z-[-2]", "animate-fade-in-nebula")}
            data-ai-hint={heroImage.imageHint}
            priority
          />
        )}
        <ConstellationBackground className="animate-fade-in-constellations" />
        <FirebaseClientProvider>
          <div className="h-full w-full overflow-y-auto">
            <div className="flex flex-col min-h-full">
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
