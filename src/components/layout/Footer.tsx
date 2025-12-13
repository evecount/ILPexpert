
import Link from 'next/link';

export default function Footer() {
  return (
    <footer className="py-6 px-4 md:px-6 mt-auto border-t relative z-10 glass-pane rounded-none rounded-t-xl">
      <div className="container mx-auto text-center text-muted-foreground flex flex-col justify-center items-center gap-4">
        <div className="flex justify-center items-center gap-4 flex-wrap">
          <p>A personal project, created with love.</p>
          <span className="text-border hidden sm:inline">|</span>
           <Link href="/privacy" className="hover:text-primary transition-colors">
            Privacy Policy
          </Link>
        </div>
        <p className="text-sm max-w-2xl mt-2">
          <strong>Disclaimer:</strong> This application is for personal reflection and entertainment only. It is intended to be a tool for spiritual journaling and is not a substitute for professional guidance.
        </p>
      </div>
    </footer>
  );
}
