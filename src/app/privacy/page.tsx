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
                  <li>Your Astrological Sign (e.g., Aries, Taurus)</li>
                  <li>Your Chinese Zodiac Sign (e.g., Tiger, Rabbit), used to infer an age range for generating age-appropriate content.</li>
                  <li>Your Gender</li>
                  <li>Your Religion or Spiritual Beliefs</li>
                </ul>
              </li>
              <li><strong>Life & Financial Context ("Soft KYC" Information):</strong>
                <ul>
                  <li>Your dependents ("Who Shares Your Journey?")</li>
                  <li>Your current life stage ("Your Current Chapter")</li>
                  <li>Your financial outlook ("Your Financial Path")</li>
                  <li>Your financial style/risk tolerance ("Your Financial Style")</li>
                  <li>The area of life you wish to focus on for the reading</li>
                </ul>
              </li>
              <li><strong>Contact Information:</strong>
                <ul>
                  <li>Your email address, which we collect to deliver your final, detailed report.</li>
                  <li>Your phone number (optional), collected only if you consent to a complimentary financial consultation.</li>
                </ul>
              </li>
              <li><strong>Consent:</strong> Explicit consent to be contacted by phone for a consultation.</li>
            </ul>

            <h3>3. How We Use Your Data</h3>
            <p>
              Your data is used for the following purposes:
            </p>
            <ul>
              <li><strong>To Generate Your Reading:</strong> Your palm image and all contextual information are sent to a third-party Generative AI model (such as Google's Gemini) to analyze the data and generate your unique palm reading preview, snippets, and final report.</li>
              <li><strong>To Personalize the Experience:</strong> Each piece of information you provide allows us to generate a small, personalized insight in return, making the experience interactive and relevant to you. The Chinese Zodiac sign is specifically used to ensure the financial and life advice provided is age-appropriate.</li>
              <li><strong>To Deliver Your Report:</strong> We use your email address solely to send you the full, completed palm reading report.</li>
              <li><strong>To Arrange a Consultation:</strong> If you provide your phone number and explicitly consent, that information will be used by our sponsoring partner to contact you to schedule a complimentary, no-obligation consultation.</li>
              <li><strong>To Provide a Sponsored Message:</strong> As disclosed in the final report, your reading is sponsored by a financial consultancy. The contextual information you provide helps make the sponsored message in the report relevant to your life stage and financial outlook.</li>
            </ul>

            <h3>4. Data Sharing and Third Parties</h3>
            <ul>
              <li><strong>Generative AI Provider:</strong> As mentioned, we use a third-party AI service to generate the content of your reading. The data you provide is processed by this service. We do not control their data handling policies beyond our service agreement with them.</li>
              <li><strong>Sponsoring Financial Consultancy:</strong> By using this service and providing your contact information with consent, you acknowledge that your reading is sponsored and that you may be contacted for a complimentary consultation. Your details (such as name, email, phone number, and the contextual answers you provided) will be shared with the sponsoring consultancy for this purpose.</li>
            </ul>

            <h3>5. Data Storage and Security</h3>
            <p>
              We take reasonable steps to protect your data. The image of your palm and your form answers are stored temporarily in your browser's local storage to facilitate the multi-step reading process and to remember your progress if you return later. This data is stored on your device and is not held on our servers between sessions. The data is cleared when you start a new reading or clear your browser data.
            </p>
            
            <h3>6. Your Rights and Choices</h3>
            <p>
              You are not required to provide any personal data to us. However, if you choose not to, we will be unable to provide you with a palm reading. You can stop the process at any time. Providing your phone number and consenting to a call are entirely optional.
            </p>

            <h3>7. Children's Privacy</h3>
            <p>
              Our service is not intended for individuals under the age of 18. We do not knowingly collect personal data from children. The use of the Chinese Zodiac sign is a measure to provide age-appropriate content and discourage use by very young individuals.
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
