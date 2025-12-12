
import Link from 'next/link';

export default function Footer() {
  return (
    <footer className="py-6 px-4 md:px-6 mt-auto border-t bg-background/50 backdrop-blur-sm relative z-10">
      <div className="container mx-auto text-center text-muted-foreground flex flex-col justify-center items-center gap-4">
        <div className="flex justify-center items-center gap-4 flex-wrap">
          <p>Property of Eve Count Pte Ltd - Singapore 2026</p>
          <span className="text-border hidden sm:inline">|</span>
           <Link href="/pitch-deck" className="hover:text-primary transition-colors">
            Our Philosophy
          </Link>
          <span className="text-border hidden sm:inline">|</span>
          <Link href="/privacy" className="hover:text-primary transition-colors">
            Privacy Policy
          </Link>
        </div>
        <p className="text-sm max-w-2xl mt-2">
          <strong>Disclaimer:</strong> This application is for entertainment and self-reflection only. It uses the art of palmistry as a framework for personal insight and is not intended to be a substitute for professional advice or to conflict with any belief system.
        </p>
      </div>
    </footer>
  );
}
