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
            <CardTitle className="font-headline text-4xl">Privacy Policy for PalmReaderAI</CardTitle>
          </CardHeader>
          <CardContent className="prose dark:prose-invert max-w-none">
            <p>
              <strong>Last updated: [Date of Last Update]</strong>
            </p>
            
            <p className="p-4 border-l-4 border-destructive bg-destructive/10 text-destructive-foreground">
              <strong>Disclaimer:</strong> This is a draft privacy policy generated to reflect the current functionality of the application. It is not legal advice. You must consult with a qualified legal professional to ensure this policy is complete, accurate, and compliant with all relevant laws and regulations (such as the PDPA in Singapore) before launching your application.
            </p>
            
            <h3>1. Introduction</h3>
            <p>
              Welcome to PalmReaderAI. We are committed to protecting your privacy and handling your data in an open and transparent manner. This privacy policy explains what personal data we collect from you, how we use it, and what your rights are in relation to that data.
            </p>

            <h3>2. Data We Collect</h3>
            <p>
              To provide you with a personalized palm reading experience, we collect the following categories of information:
            </p>
            <ul>
              <li><strong>Image Data:</strong> A photograph of your palm. We process this image to analyze its features but do not store the original color image long-term.</li>
              <li><strong>Personal Details for Reading Context:</strong>
                <ul>
                  <li>Which hand you provided (Left or Right)</li>
                  <li>Your Astrological Sign</li>
                  <li>Your Gender</li>
                  <li>Your Religion or Spiritual Beliefs</li>
                </ul>
              </li>
              <li><strong>Life & Financial Context (KYC Information):</strong>
                <ul>
                  <li>Your dependents ("Who Shares Your Journey?")</li>
                  <li>Your current life stage ("Your Current Chapter")</li>
                  <li>Your financial outlook ("Your Financial Path")</li>
                  <li>The area of life you wish to focus on for the reading</li>
                </ul>
              </li>
              <li><strong>Contact Information:</strong> Your email address, which we collect to deliver your final, detailed report.</li>
            </ul>

            <h3>3. How We Use Your Data</h3>
            <p>
              Your data is used for the following purposes:
            </p>
            <ul>
              <li><strong>To Generate Your Reading:</strong> Your palm image and all contextual information are sent to a third-party Generative AI model (such as Google's Gemini) to analyze the data and generate your unique palm reading preview, snippets, and final report.</li>
              <li><strong>To Personalize the Experience:</strong> Each piece of information you provide allows us to generate a small, personalized insight in return, making the experience interactive and relevant to you.</li>
              <li><strong>To Deliver Your Report:</strong> We use your email address solely to send you the full, completed palm reading report.</li>
              <li><strong>To Provide a Sponsored Message:</strong> As disclosed in the final report, your reading is sponsored by a financial consultancy. The final section of your report contains a message from them, and the contextual information you provide helps make this message relevant. This may lead to an offer for a complimentary, no-obligation consultation with a financial consultant.</li>
            </ul>

            <h3>4. Data Sharing and Third Parties</h3>
            <ul>
              <li><strong>Generative AI Provider:</strong> As mentioned, we use a third-party AI service to generate the content of your reading. The data you provide is processed by this service. We do not control their data handling policies beyond our service agreement with them.</li>
              <li><strong>Sponsoring Financial Consultancy:</strong> By using this service and providing your email, you acknowledge that your reading is sponsored and that you may be contacted for a complimentary consultation.</li>
            </ul>

            <h3>5. Data Storage and Security</h3>
            <p>
              We take reasonable steps to protect your data. The image of your palm is stored temporarily in your browser's local storage to facilitate the multi-step reading process and is cleared when you get a new reading or close the session. We do not permanently store your palm images or full reports on our servers after the session.
            </p>
            
            <h3>6. Your Rights and Choices</h3>
            <p>
              You are not required to provide any personal data to us. However, if you choose not to, we will be unable to provide you with a palm reading. You can stop the process at any time. We do not currently offer a method to delete data after a report has been generated and emailed, as it is not stored in a user-specific account.
            </p>

            <h3>7. Children's Privacy</h3>
            <p>
              Our service is not intended for individuals under the age of 18. We do not knowingly collect personal data from children.
            </p>

            <h3>8. Changes to This Privacy Policy</h3>
            <p>
              We may update this privacy policy from time to time. The "Last updated" date at the top of this policy will indicate when the latest revisions were made.
            </p>

            <h3>9. Contact Us</h3>
            <p>
              If you have any questions or concerns about this privacy policy, please contact us at [Your Contact Email Address].
            </p>
          </CardContent>
        </Card>
      </main>
      <Footer />
    </div>
  );
}
