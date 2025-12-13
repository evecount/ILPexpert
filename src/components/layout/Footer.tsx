
import Link from 'next/link';

export default function Footer() {
  return (
    <footer className="py-6 px-4 md:px-6 mt-auto relative z-10">
      <div className="container mx-auto text-center text-muted-foreground flex flex-col justify-center items-center gap-4">
        <p>A family project, lovingly dedicated to the Su Sisters.</p>
        
        <div className="flex flex-col sm:flex-row justify-center items-center gap-x-4 gap-y-2 text-sm">
           <Link href="/privacy" className="hover:text-primary transition-colors">
            Privacy Policy
          </Link>
          <span className="text-border hidden sm:inline">|</span>
          <p className="max-w-2xl">
            This is a personal project, created with love. The reflections are generated to inspire and comfort, and are not a substitute for personal faith or guidance.
          </p>
        </div>
      </div>
    </footer>
  );
}
