
"use client";

import Header from '@/components/layout/Header';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Hand, Target, MessageSquare, BrainCircuit, Users, Scaling } from 'lucide-react';

export default function PitchDeckPage() {
  return (
    <>
      <Header />
      <main className="flex-grow container mx-auto px-4 py-8 md:py-16">
        <div className="max-w-4xl mx-auto bg-card p-4 md:p-8 rounded-2xl shadow-xl border">
          <Card className="shadow-none border-0 bg-transparent">
            <CardHeader className="text-center">
              <h1 className="font-headline text-5xl text-primary">From Insight to Conversation</h1>
              <p className="text-xl text-muted-foreground mt-2">The Palm Reading Club Philosophy</p>
            </CardHeader>
            <CardContent className="px-4 md:px-8 py-6 space-y-12">
              
              <div className="p-6 border-l-4 border-primary bg-primary/10 rounded-r-lg">
                  <p className="text-2xl italic text-foreground/90">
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
                    <strong className="text-accent">For the User:</strong> It's a free, fun, and shareable moment of introspection. It's a daily ritual that offers a spark of insight.
                  </li>
                  <li>
                    <strong className="text-accent">For the Professional:</strong> It's a revolutionary tool that delivers pre-qualified prospects with rich, contextual data about their mindset, life stage, and financial personality, enabling hyper-personalized first contact.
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
                    <li><strong className="text-accent">Reciprocity:</strong> We provide immediate value with AI snippets after every question, making users feel valued and more willing to share in return.</li>
                    <li><strong className="text-accent">The Endowment Effect:</strong> Users actively co-create their own reading, increasing their investment in the outcome and their desire to see the final report.</li>
                    <li><strong className="text-accent">Narrative Transportation:</strong> The journey is framed as a story of self-discovery, making the process emotionally engaging rather than a chore.</li>
                    <li><strong className="text-accent">Rewarding Feedback Loops:</strong> Instant, rewarding feedback after each action creates a satisfying, game-like loop that pulls the user through the process.</li>
                </ul>
              </section>

              <section className="space-y-4">
                <h2 className="font-headline text-3xl text-primary flex items-center gap-3"><Users className="w-8 h-8" /> The Value for Financial Professionals</h2>
                <p className="text-lg text-foreground/80 leading-relaxed">
                  This tool provides a multi-dimensional "soft KYC" profile before the first conversation even begins. We gather invaluable qualitative data, such as:
                </p>
                <ul className="list-disc list-inside space-y-2 text-lg text-foreground/80 leading-relaxed">
                  <li><strong className="text-accent">Investment Horizon:</strong> Inferred from their 'Current Chapter'.</li>
                  <li><strong className="text-accent">Risk Tolerance:</strong> Understood through their 'Financial Style' archetype.</li>
                  <li><strong className="text-accent">Dependents & Responsibilities:</strong> Revealed by 'Who Shares Your Journey?'.</li>
                  <li><strong className="text-accent">Financial Priorities:</strong> Gleaned from their chosen 'Financial Path'.</li>
                </ul>
                <p className="text-lg text-foreground/80 leading-relaxed">
                  This allows financial advisors to start relationships based on insight and understanding, positioning them as thoughtful partners, not salespeople. This is the future of intelligent, ethical, and effective client acquisition in the fintech and insurtech space.
                </p>
              </section>

              <section className="space-y-4">
                <h2 className="font-headline text-3xl text-primary flex items-center gap-3"><Scaling className="w-8 h-8" /> The Pipeline: A Multi-Billion Dollar Engine</h2>
                <p className="text-lg text-foreground/80 leading-relaxed">
                  Palm Reading Club is more than a single application; it's a proof-of-concept for a highly adaptable core pipeline. This system, which turns cold data collection into a warm and engaging experience, can be applied to virtually any industry that suffers from low engagement on intake forms.
                </p>
                <ul className="list-disc list-inside space-y-2 text-lg text-foreground/80 leading-relaxed">
                  <li><strong className="text-accent">Healthcare & Telemedicine:</strong> An AI-powered symptom checker that starts with a photo and asks interactive questions to provide a preliminary analysis and triage recommendation.</li>
                  <li><strong className="text-accent">Mental Health & Therapy:</strong> A reflective AI journal that responds to entries with gentle, Socratic questions, helping users track moods and prepare for sessions with a human therapist.</li>
                  <li><strong className="text-accent">Diet & Nutrition:</strong> An instant meal analyzer that begins with a photo of a meal and asks about health goals to provide an immediate nutritional breakdown and coaching.</li>
                  <li><strong className="text-accent underline">Scientific R&D:</strong> A sophisticated "inject method" for a research AI. Our interactive flow allows human experts to guide a generative AI through complex problems (like materials design or drug discovery), creating a rapid, intuitive, human-in-the-loop system for "accumulative testing" and accelerated innovation.</li>
                </ul>
                <p className="text-lg text-foreground/80 leading-relaxed">
                  By mastering this pipeline, we are not just building one application; we are building a repeatable engine for turning curiosity into high-quality, qualified data across a multitude of high-value industries.
                </p>
              </section>
              
            </CardContent>
          </Card>
        </div>
      </main>
    </>
  );
}
