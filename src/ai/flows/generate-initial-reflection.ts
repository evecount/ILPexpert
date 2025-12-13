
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
    .describe('A short, compassionate sentence acknowledging the user\'s entry, connecting it to the passage.'),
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

The user was reflecting on a specific Bible passage and has just shared their personal thoughts. Your task is to provide a single, brief, and reassuring sentence that acknowledges their courage in sharing and connects their feelings to the theme of the passage. Do not analyze or solve their problem. Simply create a warm, relevant, and welcoming space.

Bible Passage for Context: "{{{passage}}}"

User's Reflection: "{{{reflectionText}}}"

Examples of good responses:
- If the passage was Psalm 23 ("The Lord is my shepherd") and the user wrote about feeling lost: "Thank you for sharing. It's in moments of feeling lost that the promise of a shepherd's guidance can bring the most comfort."
- If the passage was Matthew 11 ("Come to me, all you who are weary") and the user wrote about being tired: "It takes courage to admit you are weary; you are echoing the very invitation for rest that this passage offers."
- If the passage was about strength and the user wrote about their fears: "Voicing our fears is the first step toward finding the strength promised in this scripture."

Generate a single sentence acknowledgment now, linking the user's reflection to the provided passage.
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
