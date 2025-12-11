'use server';

/**
 * @fileOverview Generates a short, contextual snippet for a palm reading.
 *
 * - generateReadingSnippet - A function that generates the snippet.
 * - GenerateReadingSnippetInput - The input type for the function.
 * - GenerateReadingSnippetOutput - The return type for the function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateReadingSnippetInputSchema = z.object({
  palmImageUri: z
    .string()
    .describe(
      "A photo of a palm, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
  contextType: z
    .enum(['hand', 'astrologicalSign', 'gender', 'religion', 'readingFocus', 'dependents', 'lifeStage', 'financialPath', 'email'])
    .describe('The type of context being provided.'),
  contextValue: z.string().describe('The value of the context (e.g., "Left Hand", "Aries", "Female", "Christianity").'),
});
export type GenerateReadingSnippetInput = z.infer<
  typeof GenerateReadingSnippetInputSchema
>;

const GenerateReadingSnippetOutputSchema = z.object({
  snippet: z
    .string()
    .describe('A short, insightful snippet based on the provided context.'),
});
export type GenerateReadingSnippetOutput = z.infer<
  typeof GenerateReadingSnippetOutputSchema
>;

export async function generateReadingSnippet(
  input: GenerateReadingSnippetInput
): Promise<GenerateReadingSnippetOutput> {
  return generateReadingSnippetFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateReadingSnippetPrompt',
  input: {schema: GenerateReadingSnippetInputSchema},
  output: {schema: GenerateReadingSnippetOutputSchema},
  prompt: `You are an expert palm reader. A user has provided an image of their palm and one piece of personal information. 
  
Palm Image: {{media url=palmImageUri}}
Context Type: {{{contextType}}}
Context Value: {{{contextValue}}}

Analyze the palm in light of this new information and provide a single, intriguing sentence that connects the two. The tone should be insightful and respectful.

For example:
- If the context is Hand: Left Hand, you could say: "Reading your left hand reveals the innate potential you were born with, a blueprint of your inner self."
- If the context is Hand: Right Hand, you could say: "Your right hand shows the story of your actions and choices, a testament to the path you are actively forging."
- If the context is Astrological Sign: Aries, you could say: "As an Aries, the strong, clear headline on your palm suggests a mind that is both bold and decisive."
- If the context is Gender: Female, you could say: "The gentle curve of your heart line, combined with your feminine energy, points to a deeply nurturing and compassionate nature."
- If the context is Religion: Christianity, you could say: "The unbroken life line on your palm reflects a strong faith and the steadfast path you walk in your spiritual journey."
- If the context is Financial Path: Fortifying My Foundations, you could say: "Your focus on building a strong foundation is reflected in the clear and stable structure of your palm, a sign of prudence and inner strength."
- If the context is email: [any email address], you could say: "Your destiny is being written. Your full reading will arrive in your inbox shortly."

The snippet should be short, insightful, and make the user curious to provide more information. It must be only one sentence.`,
});

const generateReadingSnippetFlow = ai.defineFlow(
  {
    name: 'generateReadingSnippetFlow',
    inputSchema: GenerateReadingSnippetInputSchema,
    outputSchema: GenerateReadingSnippetOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
