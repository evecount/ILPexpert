"use client";

import Link from 'next/link';
import { usePathname } from 'next/navigation';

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
      <div className="container mx-auto text-center text-muted-foreground flex flex-col justify-center items-center space-y-4">
        {isBusinessPage ? (
           <p className="font-sans text-sm">
              Property of Eve Count Pte Ltd - gwen@evecount.com
          </p>
        ) : (
          <div className="bg-card/40 p-6 rounded-2xl max-w-2xl w-full">
            <div className="space-y-2">
                <p className="font-calligraphy text-4xl text-accent">
                    Lovingly Dedicated
                </p>
                <div className="text-lg">
                     <p className="font-calligraphy text-3xl mt-2">To the Su Sisters,</p>
                    <p className="text-xl">Patricia, Lily, Daisy, Gracie, and Susan.</p>
                    <p className="mt-4">
                        With gratitude to our Godparents, James &amp; Maggie Kiong,
                    </p>
                     <p className="text-xl">
                        Family, and Friends.
                    </p>
                </div>
                <div className="mt-4">
                  <p className="font-calligraphy text-2xl text-accent">
                    Special Thanks
                  </p>
                  <p className="text-xl">
                    St Hilda's Church & St Peter's Church
                  </p>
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
