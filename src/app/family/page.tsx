
"use client";

import Header from '@/components/layout/Header';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

const familyPassages = [
    // Grandparents
    { group: 'Grandparents', name: "Mama", verse: "Proverbs 31:15", text: "She gets up while it is still night; she provides food for her family...", meaning: "For a matriarch's loving legacy" },
    { group: 'Grandparents', name: "Kong Kong", verse: "Proverbs 15:23", text: "A person finds joy in giving an apt reply—and how good is a timely word!", meaning: "For a patriarch's timeless wit" },
    
    // Family & Friends (Alphabetical)
    { group: 'Family & Friends', name: "Amanda", verse: "1 John 3:1", text: "See what great love the Father has lavished on us, that we should be called children of God!", meaning: "From 'Worthy of Love'" },
    { group: 'Family & Friends', name: "Andy", verse: "Joshua 1:9", text: "Be strong and courageous. Do not be afraid... for the Lord your God will be with you wherever you go.", meaning: "From 'Brave'" },
    { group: 'Family & Friends', name: "Anthony", verse: "1 Peter 2:9", text: "But you are a chosen people, a royal priesthood, a holy nation, God’s special possession...", meaning: "For one who is precious" },
    { group: 'Family & Friends', name: "Benjamin", verse: "Deuteronomy 33:12", text: "Let the beloved of the Lord rest secure in Him, for He shields him all day long...", meaning: "From 'Son of My Right Hand'" },
    { group: 'Family & Friends', name: "Brandon", verse: "Ephesians 6:10", text: "Finally, be strong in the Lord and in His mighty power.", meaning: "From 'Prince/Chieftain'" },
    { group: 'Family & Friends', name: "Carissa-Joy", verse: "Nehemiah 8:10", text: "The joy of the Lord is your strength.", meaning: "For a joyful and gracious heart" },
    { group: 'Family & Friends', name: "Chelsea", verse: "Song of Songs 2:12", text: "Flowers appear on the earth; the season of singing has come...", meaning: "For a vibrant, musical soul" },
    { group: 'Family & Friends', name: "Cheryl-Grace", verse: "2 Timothy 1:9", text: "He has saved us and called us to a holy life—not because of anything we have done but because of His own purpose and grace.", meaning: "For a beloved and graceful calling" },
    { group: 'Family & Friends', name: "Christine", verse: "Colossians 3:12", text: "Therefore, as God’s chosen people, holy and dearly loved, clothe yourselves with compassion, kindness, humility, gentleness and patience.", meaning: "For one who is a follower of Christ" },
    { group: 'Family & Friends', name: "Christopher", verse: "Galatians 6:2", text: "Carry each other’s burdens, and in this way you will fulfill the law of Christ.", meaning: "From 'Christ-bearer'" },
    { group: 'Family & Friends', name: "Daisy", verse: "Genesis 1:12", text: "The land produced vegetation: plants bearing seed according to their kinds and trees bearing fruit with seed in it according to their kinds. And God saw that it was good.", meaning: "From 'Day's Eye/Flower'" },
    { group: 'Family & Friends', name: "Daniel", verse: "Daniel 2:22", text: "He reveals deep and hidden things; He knows what lies in darkness, and light dwells with Him.", meaning: "From 'God is my Judge'" },
    { group: 'Family & Friends', name: "David", verse: "Psalm 18:2", text: "The Lord is my rock, my fortress and my deliverer; my God is my rock, in whom I take refuge.", meaning: "From 'Beloved'" },
    { group: 'Family & Friends', name: "Dianah", verse: "Psalm 139:14", text: "I praise you because I am fearfully and wonderfully made; your works are wonderful, I know that full well.", meaning: "For one who is divine and luminous" },
    { group: 'Family & Friends', name: "Esther", verse: "Esther 4:14", text: "And who knows but that you have come to your royal position for such a time as this?", meaning: "For a natural leader" },
    { group: 'Family & Friends', name: "Gracie", verse: "2 Corinthians 9:8", text: "And God is able to bless you abundantly, so that in all things at all times, having all that you need, you will abound in every good work.", meaning: "From 'Grace'" },
    { group: 'Family & Friends', name: "Gwendalynn", verse: "Ephesians 1:3", text: "Praise be to the God and Father of our Lord Jesus Christ, who has blessed us in the heavenly realms with every spiritual blessing in Christ.", meaning: "From 'Blessed'" },
    { group: 'Family & Friends', name: "Horace", verse: "Ecclesiastes 3:1", text: "There is a time for everything, and a season for every activity under the heavens.", meaning: "From 'Timekeeper'" },
    { group: 'Family & Friends', name: "Isaac", verse: "Genesis 21:6", text: "God has brought me laughter, and everyone who hears about this will laugh with me.", meaning: "From 'Laughter'" },
    { group: 'Family & Friends', name: "James", verse: "James 1:5", text: "If any of you lacks wisdom, you should ask God, who gives generously to all without finding fault...", meaning: "A classic verse on wisdom" },
    { group: 'Family & Friends', name: "Jane", verse: "John 1:16", text: "Out of his fullness we have all received grace in place of grace already given.", meaning: "For one who is God's gracious gift" },
    { group: 'Family & Friends', name: "Jeremy", verse: "Jeremiah 29:11", text: '"For I know the plans I have for you," declares the Lord, "plans to prosper you and not to harm you..."', meaning: "For a hopeful future" },
    { group: 'Family & Friends', name: "John", verse: "John 1:5", text: "The light shines in the darkness, and the darkness has not overcome it.", meaning: "From 'Graced by God'" },
    { group: 'Family & Friends', name: "John-David", verse: "Psalm 84:11", text: "For the Lord God is a sun and shield; the Lord bestows favor and honor; no good thing does He withhold from those whose walk is blameless.", meaning: "For one who is Beloved & Graced by God" },
    { group: 'Family & Friends', name: "Jonathan", verse: "1 Samuel 18:1", text: "The soul of Jonathan was knit to the soul of David, and Jonathan loved him as his own soul.", meaning: "For a loyal friend" },
    { group: 'Family & Friends', name: "Julia", verse: "Romans 15:13", text: "May the God of hope fill you with all joy and peace as you trust in Him...", meaning: "For a youthful spirit" },
    { group: 'Family & Friends', name: "Kelli-Ann", verse: "Isaiah 61:10", text: "I delight greatly in the Lord; my soul rejoices in my God. For he has clothed me with garments of salvation and arrayed me in a robe of his righteousness.", meaning: "For a warrior of grace" },
    { group: 'Family & Friends', name: "Kristel", verse: "Psalm 51:10", text: "Create in me a pure heart, O God, and renew a steadfast spirit within me.", meaning: "From 'Crystal/Pure'" },
    { group: 'Family & Friends', name: "Lawrence", verse: "2 Timothy 4:7", text: "I have fought the good fight, I have finished the race, I have kept the faith.", meaning: "From 'Laurel/Victory'" },
    { group: 'Family & Friends', name: "Leslie", verse: "Psalm 46:5", text: "God is within her, she will not fall; God will help her at break of day.", meaning: "For one with a protected spirit" },
    { group: 'Family & Friends', name: "Lily", verse: "Matthew 6:28-29", text: "See how the flowers of the field grow. They do not labor or spin. Yet I tell you that not even Solomon in all his splendor was dressed like one of these.", meaning: "From 'Lily/Flower'" },
    { group: 'Family & Friends', name: "Maggie", verse: "Matthew 13:45", text: "...the kingdom of heaven is like a merchant looking for fine pearls. When he found one of great value, he went away and sold everything he had and bought it.", meaning: "From 'Pearl'" },
    { group: 'Family & Friends', name: "Neil", verse: "Jude 1:20", text: "But you, dear friends, by building yourselves up in your most holy faith and praying in the Holy Spirit...", meaning: "From 'Champion'" },
    { group: 'Family & Friends', name: "Noel", verse: "Luke 2:10", text: 'I bring you good news that will cause great joy for all the people.', meaning: "From 'Christmas/Birth'" },
    { group: 'Family & Friends', name: "Oliver", verse: "Psalm 34:14", text: "Turn from evil and do good; seek peace and pursue it.", meaning: "For a peaceful heart" },
    { group: 'Family & Friends', name: "Pamela", verse: "Proverbs 16:24", text: "Gracious words are a honeycomb, sweet to the soul and healing to the bones.", meaning: "From 'All Honey'" },
    { group: 'Family & Friends', name: "Patricia", verse: "Romans 12:10", text: "Be devoted to one another in love. Honor one another above yourselves.", meaning: "From 'Noble'" },
    { group: 'Family & Friends', name: "Peter", verse: "Matthew 16:18", text: "And I tell you that you are Peter, and on this rock I will build my church...", meaning: "From 'Rock'" },
    { group: 'Family & Friends', name: "Sara", verse: "Jeremiah 33:6", text: "Nevertheless, I will bring health and healing to it; I will heal my people and will let them enjoy abundant peace and security.", meaning: "From 'Princess'" },
    { group: 'Family & Friends', name: "Sarah", verse: "Genesis 17:16", text: "I will bless her so that she will be the mother of nations; kings of peoples will come from her.", meaning: "From 'Princess'" },
    { group: 'Family & Friends', name: "Stacey", verse: "1 Corinthians 15:58", text: "Therefore, my dear brothers and sisters, stand firm. Let nothing move you. Always give yourselves fully to the work of the Lord...", meaning: "For one who is steadfast" },
    { group: 'Family & Friends', name: "Stanley", verse: "Isaiah 43:19", text: "See, I am doing a new thing! Now it springs up; do you not perceive it? I am making a way in the wilderness and streams in the wasteland.", meaning: "For clearing a new path" },
    { group: 'Family & Friends', name: "Suhsan", verse: "Psalm 119:105", text: "Your word is a lamp for my feet, a light on my path.", meaning: "For a radiant spirit" },
    { group: 'Family & Friends', name: "Susan", verse: "Psalm 91:4", text: "He will cover you with His feathers, and under His wings you will find refuge; His faithfulness will be your shield and rampart.", meaning: "For a shield in the night & a faithful refuge" },
].sort((a, b) => {
    if (a.group < b.group) return -1;
    if (a.group > b.group) return 1;
    return a.name.localeCompare(b.name);
});

// Helper to group passages by their group property
const groupedPassages = familyPassages.reduce((acc, passage) => {
  const group = passage.group || 'Family & Friends';
  if (!acc[group]) {
    acc[group] = [];
  }
  acc[group].push(passage);
  return acc;
}, {} as Record<string, typeof familyPassages>);


export default function FamilyPage() {
  return (
    <>
      <Header />
      <main className="flex-grow container mx-auto px-4 py-8 md:py-16">
        <div className="max-w-4xl mx-auto bg-card p-4 md:p-8 rounded-2xl shadow-xl border">
          <Card className="shadow-none border-0 bg-transparent">
            <CardHeader className="text-center">
              <CardTitle className="font-headline text-5xl text-primary">A Dedication of Names</CardTitle>
              <CardDescription className="text-xl font-serif space-y-4">
                <p>
                  This is a place of quiet reflection, created as a personal gift. Each name below holds a special verse, chosen as a heartfelt prayer for that person.
                </p>
                <p>
                  The main page of this little site offers a space to choose a passage of scripture and share your thoughts. In return, you will receive a gentle, thoughtful response to help guide your reflection. May you find peace and comfort here.
                </p>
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
