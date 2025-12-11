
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
    .enum(['hand', 'astrologicalSign', 'birthYearSign', 'gender', 'religion', 'readingFocus', 'dependents', 'lifeStage', 'financialPath', 'financialStyle', 'email', 'phoneNumber', 'consentToCall'])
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
  config: {
    safetySettings: [
      {
        category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT',
        threshold: 'BLOCK_LOW_AND_ABOVE',
      },
    ],
  },
  prompt: `You are an expert palm reader. A user has provided an image of their palm and one piece of personal information. 
  
Palm Image: {{media url=palmImageUri}}
Context Type: {{{contextType}}}
Context Value: {{{contextValue}}}

Analyze the palm in light of this new information and provide a single, intriguing sentence that connects the two. The tone should be insightful and respectful.

For example:
- If context is Hand (Left): "Reading your left hand reveals the innate potential you were born with, a blueprint of your inner self."
- If context is Hand (Right): "Your right hand shows the story of your actions and choices, a testament to the path you are actively forging."
- If context is Astrological Sign (Aries): "As an Aries, the strong, clear headline on your palm suggests a mind that is both bold and decisive."
- If context is birthYearSign (Tiger - 1998): "Being a Tiger born in 1998, the energy in your palm suggests a natural-born leader, courageous and confident in your pursuits."
- If context is Gender (Female): "The gentle curve of your heart line, combined with your feminine energy, points to a deeply nurturing and compassionate nature."
- If context is Dependents (My children): "The well-defined family ring on your thumb speaks to the deep love and protective instinct you hold for your children."
- If context is Life Stage (Building my career): "The upward-reaching branches from your life line signal a period of growth and ambition as you build your career."
- If context is Financial Path (Fortifying My Foundations): "Your focus on building a strong foundation is reflected in the clear and stable structure of your palm, a sign of prudence and inner strength."
- If context is Financial Style (The Daring Pioneer): "This bold financial style is mirrored in the adventurous lines of your palm, suggesting a journey of high risk and high reward."
- If context is Religion (Christianity): "The unbroken life line on your palm reflects a strong faith and the steadfast path you walk in your spiritual journey."
- If context is Reading Focus (My Heart & Relationships): "By focusing on your heart, you're asking to understand the deepest connections written in your palm."
- If context is email (any email address): "Your destiny is being written. Your full reading will arrive in your inbox shortly."
- If context is consentToCall (true): "Thank you. By opening this door, you invite new conversations about securing your journey."

The snippet must be short, insightful, and make the user curious to provide more information. It must be only one sentence.`,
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

    