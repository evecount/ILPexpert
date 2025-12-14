
"use client";

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Button } from '../ui/button';
import { Gift } from 'lucide-react';

export default function Footer() {
  const pathname = usePathname();
  const isBusinessPage = [
    '/dashboard',
    '/pitch-deck',
    '/shepherds-guide',
    '/sponsorship',
  ].includes(pathname);

  return (
    <footer className="py-6 px-4 md:px-6 mt-auto relative z-10">
      <div className="container mx-auto text-center text-muted-foreground flex flex-col justify-center items-center">
        {isBusinessPage ? (
           <p className="font-sans text-sm">
              <Link href="/dashboard" className="hover:underline">Property of Eve Count Pte Ltd</Link> - gwen@evecount.com
          </p>
        ) : (
          <div className="bg-card/40 p-4 rounded-2xl max-w-2xl w-full">
            <div className="space-y-4">
              <div className="mb-4">
                <Button asChild variant="outline" size="lg" className="bg-background/70 text-lg">
                  <Link href="/gift">
                    <Gift className="mr-2 h-5 w-5" />
                    Gift a Verse to a Friend
                  </Link>
                </Button>
              </div>

              <div>
                <p className="text-xl">
                  Lovingly Dedicated
                </p>
              </div>

              <div className="space-y-1">
                  <p className="font-calligraphy text-3xl text-accent">Su Sisters</p>
                  <p className="text-lg">Patricia, Lily, Daisy, Gracie &amp; Susan</p>
              </div>

              <div className="space-y-1 pt-2">
                  <p className="font-calligraphy text-3xl text-accent">Godparents</p>
                  <p className="text-lg">James &amp; Maggie Kiong</p>
              </div>
              
              <div className="space-y-1 pt-2">
                  <p className="font-calligraphy text-2xl text-accent">
                    Special Thanks to <Link href="/family" className="hover:underline">Family</Link> &amp; Friends
                  </p>
                  <div className="text-lg flex flex-col sm:flex-row items-center justify-center gap-x-3 gap-y-1">
                    <Link href="https://share.google/lR5coT376PBWoxNvi" target="_blank" rel="noopener noreferrer" className="hover:text-primary transition-colors underline">St Hilda's Church</Link>
                    <span className="hidden sm:inline">&bull;</span>
                    <Link href="https://share.google/w0LvqYapvYgCqytfW" target="_blank" rel="noopener noreferrer" className="hover:text-primary transition-colors underline">St Peter's Church</Link>
                     <span className="hidden sm:inline">&bull;</span>
                    <Link href="https://share.google/lMVhQq5KJ7FWRvGCU" target="_blank" rel="noopener noreferrer" className="hover:text-primary transition-colors underline">St. Michael’s Cathedral Basilica</Link>
                  </div>
              </div>
            </div>
          </div>
        )}

        <div className="w-48 h-px bg-primary/20 my-2"></div>

        <p className="text-sm">
           <Link href="/about" className="hover:text-primary transition-colors underline">
            About
          </Link>
          <span className="mx-2">|</span>
          <Link href="/sponsorship" className="hover:text-primary transition-colors underline">
            Sponsorship
          </Link>
          <span className="mx-2">|</span>
          <Link href="/privacy" className="hover:text-primary transition-colors underline">
            Privacy Policy
          </Link>
        </p>
        {!isBusinessPage && (
            <p className="text-sm">
                The reflections are generated to inspire and comfort, and are not a substitute for fellowship or spiritual guidance.
            </p>
        )}
      </div>
    </footer>
  );
}
