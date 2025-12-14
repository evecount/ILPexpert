
"use client";

import Header from '@/components/layout/Header';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { passages } from '@/lib/passages';

const familyPassages = passages.filter(p => p.name).map(p => ({
  group: (p.name === 'Mama' || p.name === 'Kong Kong') ? 'Grandparents' : 'Family & Friends',
  name: p.name || '',
  verse: p.verse,
  text: p.text || p.fullText.substring(0, 100) + '...', // Fallback for text
  meaning: p.meaning || '', // Fallback for meaning
}));

export default function FamilyPage() {
  // Helper to group passages by their group property
  const groupedPassages = familyPassages.sort((a, b) => {
      if (a.group < b.group) return -1;
      if (a.group > b.group) return 1;
      return a.name.localeCompare(b.name);
  }).reduce((acc, passage) => {
    const group = passage.group || 'Family & Friends';
    if (!acc[group]) {
      acc[group] = [];
    }
    acc[group].push(passage);
    return acc;
  }, {} as Record<string, typeof familyPassages>);

  return (
    <>
      <Header />
      <main className="flex-grow container mx-auto px-4 py-8 md:py-16">
        <div className="max-w-4xl mx-auto bg-card p-4 md:p-8 rounded-2xl shadow-xl border">
          <Card className="shadow-none border-0 bg-transparent">
            <CardHeader className="text-center">
              <CardTitle className="font-headline text-5xl text-primary">A Dedication of Names</CardTitle>
              <CardDescription className="text-xl font-serif space-y-4">
                <div>
                  This is a place of quiet reflection, created as a personal gift. Each name below holds a special verse, chosen as a heartfelt prayer for that person.
                </div>
                <div>
                  The main page of this little site offers a space to choose a passage of scripture and share your thoughts. In return, you will receive a gentle, thoughtful response to help guide your reflection. May you find peace and comfort here.
                </div>
              </CardDescription>
              <div className="pt-6">
                <h3 className="font-headline text-3xl text-accent">A Mother's Wisdom</h3>
                <blockquote className="font-serif text-2xl text-foreground/80 mt-2">
                    "I want to be blind and deaf to what my children do, but it's very hard not to hear and see."
                </blockquote>
              </div>
            </CardHeader>
            <CardContent className="mt-8 space-y-12">
              {Object.entries(groupedPassages).map(([groupName, passages]) => (
                <div key={groupName}>
                  <h2 className="font-headline text-4xl text-center text-accent mb-8">{groupName}</h2>
                  <div className="space-y-8">
                    {passages.map((passage) => (
                      <div key={passage.name} className="p-6 rounded-xl bg-primary/5 border-primary/20 border">
                          <h3 className="font-headline text-3xl text-primary">{passage.name}</h3>
                          <p className="font-serif text-lg text-accent italic mb-2">{passage.meaning}</p>
                          <blockquote className="font-serif text-2xl text-foreground/80 border-l-4 border-accent pl-4">
                              {passage.text}
                              <footer className="text-lg mt-2 not-italic">— {passage.verse}</footer>
                          </blockquote>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </main>
    </>
  );
}
