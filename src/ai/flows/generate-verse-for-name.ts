
'use server';

/**
 * @fileOverview A flow for generating a personalized scripture verse for a given name.
 *
 * - generateVerseForName - A function that returns a verse and its reference.
 * - GenerateVerseForNameInput - The input type for the function.
 * - GenerateVerseForNameOutput - The return type for the function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const GenerateVerseForNameInputSchema = z.object({
  name: z.string().describe('A person\'s first name.'),
});
export type GenerateVerseForNameInput = z.infer<
  typeof GenerateVerseForNameInputSchema
>;

const GenerateVerseForNameOutputSchema = z.object({
  verse: z
    .string()
    .describe('A single, uplifting, and encouraging Bible verse.'),
  reference: z.string().describe('The reference for the verse (e.g., Psalm 23:1).'),
});
export type GenerateVerseForNameOutput = z.infer<
  typeof GenerateVerseForNameOutputSchema
>;

export async function generateVerseForName(
  input: GenerateVerseForNameInput
): Promise<GenerateVerseForNameOutput> {
  return generateVerseFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateVerseForNamePrompt',
  input: { schema: GenerateVerseForNameInputSchema },
  output: { schema: GenerateVerseForNameOutputSchema },
  config: {
    safetySettings: [
      {
        category: 'HARM_CATEGORY_HATE_SPEECH',
        threshold: 'BLOCK_LOW_AND_ABOVE',
      },
      {
        category: 'HARM_CATEGORY_HARASSMENT',
        threshold: 'BLOCK_LOW_AND_ABOVE',
      },
      {
        category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT',
        threshold: 'BLOCK_LOW_AND_ABOVE',
      },
    ],
  },
  prompt: `You are a wise and thoughtful biblical scholar. Your task is to select a single, beautiful, and uplifting Bible verse that resonates with the spirit or meaning of a given name.

Consider the etymology or historical significance of the name if you know it, but prioritize finding a verse that offers encouragement, hope, or a promise of strength. The verse should feel like a personal blessing.

- The verse MUST be a single, complete thought. Avoid fragments.
- Choose verses that are generally well-known and comforting.
- Examples: For "David" (beloved), Psalm 18:2 is fitting. For "Sarah" (princess), Genesis 17:16 works well. For a name like "Grace", a verse about grace is perfect. For a modern name you don't recognize, choose a universal verse about hope or strength like Jeremiah 29:11 or Isaiah 40:31.

The name is: {{{name}}}

Select one perfect verse for this name.
`,
});

const generateVerseFlow = ai.defineFlow(
  {
    name: 'generateVerseFlow',
    inputSchema: GenerateVerseForNameInputSchema,
    outputSchema: GenerateVerseForNameOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);
