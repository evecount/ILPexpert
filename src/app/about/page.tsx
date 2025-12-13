
"use client";

import Header from '@/components/layout/Header';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import Link from 'next/link';

export default function AboutPage() {
  return (
    <>
      <Header />
      <main className="flex-grow container mx-auto px-4 py-8 md:py-16">
        <div className="max-w-4xl mx-auto bg-card p-4 md:p-8 rounded-2xl shadow-xl border">
          <Card className="shadow-none border-0 bg-transparent">
            <CardHeader>
              <CardTitle className="font-headline text-4xl text-primary">About Psalm Reading Club</CardTitle>
            </CardHeader>
            <CardContent className="prose dark:prose-invert max-w-none font-serif space-y-6 text-lg">
              
              <div>
                <h3 className="font-bold">A Personal Gift, A Powerful Framework</h3>
                <p>
                  At its heart, this application was created as a private, personal gift from a loving child to their mother. It is designed to be a quiet, contemplative, and deeply personal space for spiritual reflection—a modern-day journal where one can articulate thoughts and receive a carefully curated response using machine learning sourced from scripture.
                  <br />
                  <br />
                  However, the underlying technology—which uses machine learning to create a thoughtful dialogue by carefully referencing scripture—is also a powerful framework. This project is also an exploration of that framework's potential. You can learn more about the strategic thinking behind the concept in our <Link href="/pitch-deck" className="text-primary underline">Vision for the Digital Flock</Link>.
                </p>
              </div>

              <div>
                <h3 className="font-bold">The Meaning of Our Name</h3>
                <p>
                  The name "Psalm Reading Club" carries a quiet double meaning. It's a space for reading scripture, but it also evokes the idea of holding a "psalm in your palm"—transforming your device into a tangible object of reflection, something personal and sacred held right in your hands.
                </p>
              </div>

              <div>
                <h3 className="font-bold">From Mysticism to Contemplation</h3>
                <p>
                  The core mechanics were adapted and its heart was changed for this personal version. Instead of analyzing an image, the journey here begins with scripture and a simple question: "What is on your heart today?" The AI's role was transformed from a witty analyst into a compassionate, wise listener. Its purpose is not to predict, but to reflect, comfort, and offer words of gentle encouragement.
                </p>
              </div>

              <div>
                <h3 className="font-bold">A Sacred, Private Space</h3>
                <p>
                  This public-facing version of the application is built with the absolute highest commitment to privacy. All data is handled temporarily and is not stored on our servers. There is no commercial aspect or lead generation. Its sole purpose is to serve the user in their moment of reflection. For more details, please see our <Link href="/privacy" className="text-primary underline">Privacy Policy</Link>.
                </p>
                <p className="font-bold">
                  Thank you for visiting. May you find peace and comfort here.
                </p>
              </div>

            </CardContent>
          </Card>
        </div>
      </main>
    </>
  );
}
