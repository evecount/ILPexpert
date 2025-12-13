
"use client";

import Header from '@/components/layout/Header';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

const familyPassages = [
    // Grandparents
    { name: "Mama", verse: "Proverbs 31:28", text: "Her children arise and call her blessed; her husband also, and he praises her.", meaning: "For a matriarch's loving legacy" },
    { name: "Kong Kong", verse: "Ecclesiastes 3:1", text: "There is a time for everything, and a season for every activity under the heavens.", meaning: "For a patriarch's timeless wisdom" },
    // Cousins
    { name: "Esther", verse: "Esther 4:14", text: "And who knows but that you have come to your royal position for such a time as this?", meaning: "For a natural leader" },
    { name: "Jeremy", verse: "Jeremiah 29:11", text: '"For I know the plans I have for you," declares the Lord, "plans to prosper you and not to harm you..."', meaning: "For a hopeful future" },
    { name: "Isaac", verse: "Genesis 21:6", text: "God has brought me laughter, and everyone who hears about this will laugh with me.", meaning: "From 'Laughter'" },
    { name: "David", verse: "Psalm 18:2", text: "The Lord is my rock, my fortress and my deliverer; my God is my rock, in whom I take refuge.", meaning: "From 'Beloved'" },
    { name: "John", verse: "John 1:5", text: "The light shines in the darkness, and the darkness has not overcome it.", meaning: "From 'Graced by God'" },
    { name: "Sarah", verse: "Genesis 17:16", text: "I will bless her so that she will be the mother of nations; kings of peoples will come from her.", meaning: "From 'Princess'" },
    { name: "Benjamin", verse: "Deuteronomy 33:12", text: "Let the beloved of the Lord rest secure in Him, for He shields him all day long...", meaning: "From 'Son of My Right Hand'" },
    { name: "Christopher", verse: "Galatians 6:2", text: "Carry each other’s burdens, and in this way you will fulfill the law of Christ.", meaning: "From 'Christ-bearer'" },
    { name: "Daniel", verse: "Daniel 2:22", text: "He reveals deep and hidden things; He knows what lies in darkness, and light dwells with Him.", meaning: "From 'God is my Judge'" },
    { name: "Amanda", verse: "1 John 3:1", text: "See what great love the Father has lavished on us, that we should be called children of God!", meaning: "From 'Worthy of Love'" },
    { name: "Kristel", verse: "Psalm 51:10", text: "Create in me a pure heart, O God, and renew a steadfast spirit within me.", meaning: "From 'Crystal/Pure'" },
    { name: "Brandon", verse: "Ephesians 6:10", text: "Finally, be strong in the Lord and in His mighty power.", meaning: "From 'Prince/Chieftain'" },
    { name: "Gwendalynn", verse: "Ephesians 1:3", text: "Praise be to the God and Father of our Lord Jesus Christ, who has blessed us in the heavenly realms with every spiritual blessing in Christ.", meaning: "From 'Blessed'" },
    { name: "Chelsea", verse: "Song of Songs 2:12", text: "Flowers appear on the earth; the season of singing has come...", meaning: "For a vibrant, musical soul" },
    { name: "Jonathan", verse: "1 Samuel 18:1", text: "The soul of Jonathan was knit to the soul of David, and Jonathan loved him as his own soul.", meaning: "For a loyal friend" },
    { name: "John-David", verse: "Psalm 84:11", text: "For the Lord God is a sun and shield; the Lord bestows favor and honor; no good thing does He withhold from those whose walk is blameless.", meaning: "For one who is Beloved & Graced by God" },
    // Uncles
    { name: "Peter", verse: "Matthew 16:18", text: "And I tell you that you are Peter, and on this rock I will build my church...", meaning: "From 'Rock'" },
    { name: "Horace", verse: "Ecclesiastes 3:1", text: "There is a time for everything, and a season for every activity under the heavens.", meaning: "From 'Timekeeper'" },
    { name: "Noel", verse: "Luke 2:10", text: 'I bring you good news that will cause great joy for all the people.', meaning: "From 'Christmas/Birth'" },
    { name: "Andy", verse: "Joshua 1:9", text: "Be strong and courageous. Do not be afraid... for the Lord your God will be with you wherever you go.", meaning: "From 'Brave'" },
    { name: "Lawrence", verse: "2 Timothy 4:7", text: "I have fought the good fight, I have finished the race, I have kept the faith.", meaning: "From 'Laurel/Victory'" },
    // Friend
    { name: "Neil", verse: "Jude 1:20", text: "But you, dear friends, by building yourselves up in your most holy faith and praying in the Holy Spirit...", meaning: "From 'Champion'" },
    // Godparents
    { name: "Maggie", verse: "Matthew 13:45", text: "...the kingdom of heaven is like a merchant looking for fine pearls. When he found one of great value, he went away and sold everything he had and bought it.", meaning: "From 'Pearl'" },
    { name: "James", verse: "James 1:5", text: "If any of you lacks wisdom, you should ask God, who gives generously to all without finding fault...", meaning: "A classic verse on wisdom" },
    // Su Sisters
    { name: "Patricia", verse: "Romans 12:10", text: "Be devoted to one another in love. Honor one another above yourselves.", meaning: "From 'Noble'" },
    { name: "Lily", verse: "Matthew 6:28-29", text: "And why do you worry about clothes? See how the flowers of the field grow. They do not labor or spin. Yet I tell you that not even Solomon in all his splendor was dressed like one of these.", meaning: "For a sharp mind & fiery spirit" },
    { name: "Daisy", verse: "Genesis 1:12", text: "The land produced vegetation: plants bearing seed according to their kinds and trees bearing fruit with seed in it according to their kinds. And God saw that it was good.", meaning: "From 'Day's Eye/Flower'" },
    { name: "Grace", verse: "2 Corinthians 9:8", text: "And God is able to bless you abundantly, so that in all things at all times, having all that you need, you will abound in every good work.", meaning: "From 'Grace'" },
    { name: "Susan", verse: "Luke 8:3", text: "...Susanna; and many others. These women were helping to support them out of their own means.", meaning: "From 'Lily/Rose', a supporter" },
];

export default function FamilyPage() {
  return (
    <>
      <Header />
      <main className="flex-grow container mx-auto px-4 py-8 md:py-16">
        <div className="max-w-4xl mx-auto bg-card p-4 md:p-8 rounded-2xl shadow-xl border">
          <Card className="shadow-none border-0 bg-transparent">
            <CardHeader className="text-center">
              <CardTitle className="font-headline text-5xl text-primary">A Dedication of Names</CardTitle>
              <CardDescription className="text-xl font-serif">
                Special passages chosen for the people who inspired this project. May you find your name, and with it, a little piece of joy.
              </CardDescription>
            </CardHeader>
            <CardContent className="mt-8 space-y-8">
              {familyPassages.map((passage) => (
                <div key={passage.name} className="p-6 rounded-xl bg-primary/5 border-primary/20 border">
                    <h3 className="font-headline text-3xl text-primary">{passage.name}</h3>
                    <p className="font-serif text-lg text-accent italic mb-2">{passage.meaning}</p>
                    <blockquote className="font-serif text-2xl text-foreground/80 border-l-4 border-accent pl-4">
                        {passage.text}
                        <footer className="text-lg mt-2 not-italic">— {passage.verse}</footer>
                    </blockquote>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </main>
    </>
  );
}
