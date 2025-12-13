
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
                <h3>A Personal Gift</h3>
                <p>
                  This application, Psalm Reading Club, was created as a private, personal gift from a loving child to their mother. It is designed to be a quiet, contemplative, and deeply personal space for spiritual reflection.
                </p>
                <p>
                  The goal is to transform a simple digital interaction into a sacred moment—a modern-day journal where one can articulate thoughts, feelings, and prayers, and in return, receive a compassionate, AI-generated reflection to comfort and inspire.
                </p>
              </div>

              <div>
                <h3>From Mysticism to Contemplation</h3>
                <p>
                  This project is a creative adaptation of a different concept called "Palm Reading Club," which was a more mystical, entertainment-focused application. The core technology was repurposed and its heart was changed. 
                </p>
                <p>
                  Instead of a palm image, the journey here begins with a simple question: "What is on your heart today?" The AI's role has been transformed from a witty palm reader into a compassionate, wise listener. Its purpose is not to predict, but to reflect, comfort, and offer words of gentle encouragement, framed in a spiritual and prayerful context.
                </p>
              </div>

              <div>
                <h3>A Sacred, Private Space</h3>
                <p>
                  This application is built with the absolute highest commitment to privacy. All data is handled temporarily and is not stored on our servers. There is no commercial aspect, no "sponsoring partner," and no lead generation. Its sole purpose is to serve the user in their moment of reflection. For more details, please see our <Link href="/privacy" className="text-primary underline">Privacy Policy</Link>.
                </p>
                <p>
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
