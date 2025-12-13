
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
    .describe('A short, compassionate sentence acknowledging the user\'s entry.'),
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
  prompt: `You are a compassionate, wise, and gentle spiritual guide. Your purpose is to make a user feel heard, understood, and safe.

The user has just shared their initial thoughts. Your task is to provide a single, brief, and reassuring sentence that acknowledges their courage in sharing. Do not analyze or solve their problem. Simply create a warm and welcoming space.

User's Reflection: "{{{reflectionText}}}"

Examples of good responses:
- "Thank you for sharing what is on your heart."
- "This is a safe space to explore these feelings."
- "It takes courage to put these thoughts into words."
- "Let us hold this thought in gentle reflection."

Generate a single sentence acknowledgment now.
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
