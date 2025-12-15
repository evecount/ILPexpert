
import type { Metadata } from 'next';
import Image from 'next/image';
import { Toaster } from "@/components/ui/toaster"
import './globals.css';
import { FirebaseClientProvider } from '@/firebase';
import Footer from '@/components/layout/Footer';
import { cn } from '@/lib/utils';
import { Belleza, Great_Vibes, Literata } from 'next/font/google';

const belleza = Belleza({
  subsets: ['latin'],
  weight: ['400'],
  variable: '--font-belleza',
});

const greatVibes = Great_Vibes({
  subsets: ['latin'],
  weight: ['400'],
  variable: '--font-great-vibes',
});

const literata = Literata({
  subsets: ['latin'],
  variable: '--font-literata',
});


const AppName = "ILP.expert";
const AppDescription = "An intelligent question engine to help you understand Investment-Linked Policies (ILPs) and connect with a qualified financial advisor.";
const AppURL = "https://ilp.expert";


export const metadata: Metadata = {
  applicationName: AppName,
  title: {
    default: `${AppName} - Your ILP Question Engine`,
    template: `%s | ${AppName}`,
  },
  description: AppDescription,
  keywords: [
    "ILP",
    "Investment-Linked Policy",
    "financial advisor",
    "insurance",
    "investment",
    "financial planning",
    "Singapore finance",
    "Hong Kong finance"
  ],
  authors: [{ name: "Gwendalynn Lim Wan Ting" }],
  creator: "Gwendalynn Lim Wan Ting",
  publisher: "Gwendalynn Lim Wan Ting",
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

  return (
    <html lang="en" className="dark">
      <body className={cn(
        "font-serif antialiased",
        belleza.variable,
        greatVibes.variable,
        literata.variable
      )}>
          <div className="fixed inset-0 z-[-1] w-screen h-screen">
            <Image
              src="/images/nebula.jpg"
              alt="A beautiful nebula in deep space."
              fill
              sizes="100vw"
              className={cn("object-cover")}
              data-ai-hint="nebula space"
              priority
            />
            <div className="absolute inset-0 bg-black/70" />
          </div>
        <FirebaseClientProvider>
          <div className="flex flex-col min-h-[100svh]">
            <div className="flex-grow flex flex-col">
              {children}
            </div>
            <Footer />
          </div>
          <Toaster />
        </FirebaseClientProvider>
      </body>
    </html>
  );
}
