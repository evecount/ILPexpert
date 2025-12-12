
"use client";

import Header from '@/components/layout/Header';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Hand, Target, MessageSquare, BrainCircuit, Users } from 'lucide-react';

export default function PitchDeckPage() {
  return (
    <>
      <Header />
      <main className="flex-grow container mx-auto px-4 py-8 md:py-16">
        <Card className="max-w-4xl mx-auto shadow-lg bg-card/70">
          <CardHeader className="text-center">
            <h1 className="font-headline text-5xl text-primary">From Insight to Conversation</h1>
            <p className="text-xl text-muted-foreground mt-2">The Palm Reading Club Philosophy</p>
          </CardHeader>
          <CardContent className="px-4 md:px-8 py-6 space-y-12">
            
            <div className="p-6 border-l-4 border-primary bg-primary/10 rounded-r-lg">
                <p className="text-2xl italic text-primary-foreground/90">
                    "We believe the best way to understand someone's future is to first understand their present. We've wrapped 'Know Your Customer' (KYC) principles in the mystical art of palmistry, transforming a boring form-fill into an act of self-discovery."
                </p>
            </div>

            <section className="space-y-4">
              <h2 className="font-headline text-3xl text-primary flex items-center gap-3"><Target className="w-8 h-8" /> The Problem with "Leads"</h2>
              <p className="text-lg text-foreground/80 leading-relaxed">
                For too long, the process of connecting professionals with potential clients has been cold, transactional, and soulless. We ask for a name, an email, a phone number. We reduce complex human beings—with unique dreams, fears, and ambitions—into a row on a spreadsheet. A "lead."
              </p>
              <p className="text-lg text-foreground/80 leading-relaxed">
                This approach is broken. It yields low-quality engagement and forces professionals into the role of salespeople, not trusted advisors. It starts the most important relationships on the wrong foot. Palm Reading Club is our answer.
              </p>
            </section>
            
            <section className="space-y-4">
              <h2 className="font-headline text-3xl text-primary flex items-center gap-3"><MessageSquare className="w-8 h-8" /> Our Vision: From Data to Dialogue</h2>
              <p className="text-lg text-foreground/80 leading-relaxed">
                Palm Reading Club is a sophisticated client acquisition and qualification engine disguised as a delightful, personal, and magical experience. We lead with value, providing genuine entertainment and insight first.
              </p>
              <ul className="list-disc list-inside space-y-2 text-lg text-foreground/80 leading-relaxed">
                <li>
                  <strong className="text-primary">For the User:</strong> It's a free, fun, and shareable moment of introspection. It's a daily ritual that offers a spark of insight.
                </li>
                <li>
                  <strong className="text-primary">For the Professional:</strong> It's a revolutionary tool that delivers pre-qualified prospects with rich, contextual data about their mindset, life stage, and financial personality, enabling hyper-personalized first contact.
                </li>
              </ul>
              <p className="text-lg text-foreground/80 leading-relaxed">
                Imagine a follow-up call that starts not with "You filled out a form," but with "I understand you're in a chapter of 'Building your career' and are focused on your ambitions. Let's talk about a financial strategy that supports that." This is the power of turning data into dialogue.
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="font-headline text-3xl text-primary flex items-center gap-3"><BrainCircuit className="w-8 h-8" /> The Psychological Framework: Why It Works</h2>
              <p className="text-lg text-foreground/80 leading-relaxed">
                Our application is built on established principles of behavioral science to create a compelling psychological journey that maximizes engagement and encourages transparent data sharing.
              </p>
              <ul className="list-disc list-inside space-y-2 text-lg text-foreground/80 leading-relaxed">
                  <li><strong className="text-primary">Reciprocity:</strong> We provide immediate value with AI snippets after every question, making users feel valued and more willing to share in return.</li>
                  <li><strong className="text-primary">The Endowment Effect:</strong> Users actively co-create their own reading, increasing their investment in the outcome and their desire to see the final report.</li>
                  <li><strong className="text-primary">Narrative Transportation:</strong> The journey is framed as a story of self-discovery, making the process emotionally engaging rather than a chore.</li>
                  <li><strong className="text-primary">Rewarding Feedback Loops:</strong> Instant, rewarding feedback after each action creates a satisfying, game-like loop that pulls the user through the process.</li>
              </ul>
            </section>

            <section className="space-y-4">
              <h2 className="font-headline text-3xl text-primary flex items-center gap-3"><Users className="w-8 h-8" /> The Value for Financial Professionals</h2>
              <p className="text-lg text-foreground/80 leading-relaxed">
                This tool provides a multi-dimensional "soft KYC" profile before the first conversation even begins. We gather invaluable qualitative data, such as:
              </p>
              <ul className="list-disc list-inside space-y-2 text-lg text-foreground/80 leading-relaxed">
                <li><strong className="text-primary">Investment Horizon:</strong> Inferred from their 'Current Chapter'.</li>
                <li><strong className="text-primary">Risk Tolerance:</strong> Understood through their 'Financial Style' archetype.</li>
                <li><strong className="text-primary">Dependents & Responsibilities:</strong> Revealed by 'Who Shares Your Journey?'.</li>
                <li><strong className="text-primary">Financial Priorities:</strong> Gleaned from their chosen 'Financial Path'.</li>
              </ul>
              <p className="text-lg text-foreground/80 leading-relaxed">
                This allows financial advisors to start relationships based on insight and understanding, positioning them as thoughtful partners, not salespeople. This is the future of intelligent, ethical, and effective client acquisition in the fintech and insurtech space.
              </p>
            </section>
            
          </CardContent>
        </Card>
      </main>
    </>
  );
}
