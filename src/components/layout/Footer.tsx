import Link from 'next/link';

export default function Footer() {
  const currentYear = new Date().getFullYear();
  return (
    <footer className="py-6 px-4 md:px-6 mt-12 border-t">
      <div className="container mx-auto text-center text-muted-foreground flex justify-center items-center gap-4">
        <p>&copy; {currentYear} PalmReaderAI. All rights reserved.</p>
        <span className="text-border">|</span>
        <Link href="/privacy" className="hover:text-primary transition-colors">
          Privacy Policy
        </Link>
      </div>
    </footer>
  );
}