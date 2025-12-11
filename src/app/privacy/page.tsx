"use client";

import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function PrivacyPolicyPage() {
  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <main className="flex-grow container mx-auto px-4 py-8 md:py-16">
        <Card className="max-w-4xl mx-auto shadow-lg">
          <CardHeader>
            <CardTitle className="font-headline text-4xl">Privacy Policy</CardTitle>
          </CardHeader>
          <CardContent className="prose dark:prose-invert max-w-none">
            <h2>Placeholder Privacy Policy</h2>
            <p>
              <strong>Last updated: [Date]</strong>
            </p>
            <p>
              This is a placeholder for your app's privacy policy. It is essential to consult with a legal professional to draft a comprehensive policy that complies with all relevant laws and regulations in your jurisdiction, such as the PDPA in Singapore.
            </p>
            <p>
              A proper privacy policy should clearly explain:
            </p>
            <ul>
              <li>What personal data you collect (e.g., email address, palm images, personal details provided during the reading).</li>
              <li>How and why you collect and use this data.</li>
              <li>How you store and protect the data.</li>
              <li>Your policy on sharing data with third parties (e.g., the sponsoring insurance agency).</li>
              <li>The rights of users regarding their data (e.g., access, correction, deletion).</li>
              <li>Use of cookies or other tracking technologies.</li>
              <li>Contact information for privacy-related inquiries.</li>
            </ul>
            <p>
              The information collected in this app (e.g., astrological sign, gender, dependents, life stage, financial path, religion, reading focus, and email) is used to personalize the user experience and, as disclosed, to connect users with a financial consultant. Ensure your final policy accurately reflects these practices.
            </p>
            <p className="p-4 border-l-4 border-destructive bg-destructive/10 text-destructive-foreground">
              <strong>Disclaimer:</strong> This placeholder text is not legal advice. Replace this with an official policy drafted by a qualified legal professional before launching your application.
            </p>
          </CardContent>
        </Card>
      </main>
      <Footer />
    </div>
  );
}