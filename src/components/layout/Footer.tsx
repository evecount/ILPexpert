export default function Footer() {
  const currentYear = new Date().getFullYear();
  return (
    <footer className="py-6 px-4 md:px-6 mt-12 border-t">
      <div className="container mx-auto text-center text-muted-foreground">
        <p>&copy; {currentYear} PalmReaderAI. All rights reserved.</p>
      </div>
    </footer>
  );
}
