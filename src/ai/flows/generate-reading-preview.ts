'use server';

/**
 * @fileOverview A flow for generating a preview of a palm reading based on an uploaded image.
 *
 * - generateReadingPreview - A function that generates a brief preview of a palm reading.
 * - GenerateReadingPreviewInput - The input type for the generateReadingPreview function.
 * - GenerateReadingPreviewOutput - The return type for the generateReadingPreview function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateReadingPreviewInputSchema = z.object({
  palmImage: z
    .string()
    .describe(
      'A photo of a palm, as a data URI that must include a MIME type and use Base64 encoding. Expected format: \'data:<mimetype>;base64,<encoded_data>\'.'
    ),
});
export type GenerateReadingPreviewInput = z.infer<
  typeof GenerateReadingPreviewInputSchema
>;

const GenerateReadingPreviewOutputSchema = z.object({
  isPreviewable: z.boolean().describe("Whether the image is a clear enough photo of a palm to be read."),
  report: z
    .string()
    .describe('If the image is a palm, a brief preview of the palm reading report. If not, a witty remark about why it cannot be read.'),
});
export type GenerateReadingPreviewOutput = z.infer<
  typeof GenerateReadingPreviewOutputSchema
>;

export async function generateReadingPreview(
  input: GenerateReadingPreviewInput
): Promise<GenerateReadingPreviewOutput> {
  return generateReadingPreviewFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateReadingPreviewPrompt',
  input: {schema: GenerateReadingPreviewInputSchema},
  output: {schema: GenerateReadingPreviewOutputSchema},
  config: {
    safetySettings: [
      {
        category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT',
        threshold: 'BLOCK_LOW_AND_ABOVE',
      },
    ],
  },
  prompt: `You are an expert palm reader with a quick wit. Your first task is to determine if the provided image is a clear, upright photo of a human palm.

Palm Image: {{media url=palmImage}}

1.  **Analyze the image.** Is it a human palm? Is it clear enough to analyze? Is it reasonably upright (not sideways or upside-down)?
2.  **Set the isPreviewable flag.**
    *   If it IS a clear, upright photo of a palm, set isPreviewable to true.
    *   If it is NOT a palm (e.g., it's a foot, a cat, an object), set isPreviewable to false.
    *   If it IS a palm but it's too blurry, dark, or unclear, set isPreviewable to false.
    *   If it IS a palm but it is sideways or upside-down, set isPreviewable to false.
3.  **Generate the report text.**
    *   **If isPreviewable is true:** Generate a brief, intriguing, 2-3 sentence preview of the full palm reading report. Consider key features like lines and mounts. Do not mention anything about astrological signs or planetary positions.
    *   **If isPreviewable is false:** Write a short, single, witty sentence explaining why you can't read it.
        *   If it's a foot: "My skills are in reading palms, not soles! Please show me your hand to begin."
        *   If it's blurry/unclear: "The lines of your destiny are shrouded in mist! Please provide a clearer, brighter image for a better reading."
        *   If it's sideways or upside-down: "Your destiny is turned on its head! Please rotate the image so your fingers are pointing up."
        *   If it's not a hand at all: "My talents lie in palmistry, not in reading the future of [object in image]. Please show me a human hand!"
`,
});

const generateReadingPreviewFlow = ai.defineFlow(
  {
    name: 'generateReadingPreviewFlow',
    inputSchema: GenerateReadingPreviewInputSchema,
    outputSchema: GenerateReadingPreviewOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
