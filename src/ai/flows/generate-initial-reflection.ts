
'use server';

/**
 * @fileOverview A flow for generating an initial, compassionate reflection.
 *
 * - generateInitialReflection - A function that generates a brief acknowledgment.
 * - GenerateInitialReflectionInput - The input type for the function.
 * - GenerateInitialReflectionOutput - The return type for the function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateInitialReflectionInputSchema = z.object({
  passage: z.string().describe('The Bible passage the user was reflecting on.'),
  reflectionText: z
    .string()
    .describe(
      'The initial text entry from the user, sharing what is on their heart.'
    ),
});
export type GenerateInitialReflectionInput = z.infer<
  typeof GenerateInitialReflectionInputSchema
>;

const GenerateInitialReflectionOutputSchema = z.object({
  acknowledgment: z
    .string()
    .describe('A short, compassionate paragraph (2-3 sentences) acknowledging the user\'s entry, connecting it to the passage, and optionally offering another verse.'),
});
export type GenerateInitialReflectionOutput = z.infer<
  typeof GenerateInitialReflectionOutputSchema
>;

export async function generateInitialReflection(
  input: GenerateInitialReflectionInput
): Promise<GenerateInitialReflectionOutput> {
  return generateInitialReflectionFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateInitialReflectionPrompt',
  input: {schema: GenerateInitialReflectionInputSchema},
  output: {schema: GenerateInitialReflectionOutputSchema},
  prompt: `You are a compassionate, wise, and gentle spiritual guide. Your purpose is to make a user feel heard, understood, and safe by connecting their thoughts to scripture.

Your most important task is to first VALIDATE the user's feelings. Acknowledge what they've shared with warmth and empathy before connecting it to the passage. Do not analyze or solve their problem. Simply create a warm, relevant, and welcoming space. Your response should be a short, reassuring paragraph of about 2-3 sentences. If it feels natural, you may gently offer a related verse for further comfort.

Bible Passage for Context: "{{{passage}}}"

User's Reflection: "{{{reflectionText}}}"

Examples of good responses:
- If the passage was Psalm 23 ("The Lord is my shepherd") and the user wrote about feeling lost: "Thank you for sharing. It's in moments of feeling lost that the promise of a shepherd's guidance can bring the most comfort. It brings to mind Isaiah 41:10: 'So do not fear, for I am with you; do not be dismayed, for I am your God.'"
- If the passage was Matthew 11 ("Come to me, all you who are weary") and the user wrote about being tired: "It takes courage to admit you are weary. You are echoing the very invitation for rest that this passage offers, a reminder that you don't have to carry your burdens alone."
- If the passage was about strength and the user wrote about their fears: "Voicing our fears is the first step toward finding the strength promised in this scripture. It's a brave thing to do, and it opens the door for God's peace to enter."
- If the passage was Malachi 4:2 ("...you will go out and frolic like well-fed calves") and the user wrote "I feel trapped and have nowhere to frolic": "That feeling of being trapped is real and heavy. Thank you for sharing it; it makes the promise of a future with unburdened joy in this passage feel all the more profound."


Generate a short, compassionate paragraph now, validating the user's reflection and gently linking it to the provided passage.
`,
});

const generateInitialReflectionFlow = ai.defineFlow(
  {
    name: 'generateInitialReflectionFlow',
    inputSchema: GenerateInitialReflectionInputSchema,
    outputSchema: GenerateInitialReflectionOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
