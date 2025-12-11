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
  previewReport: z
    .string()
    .describe('A brief preview of the palm reading report.'),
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
  prompt: `Analyze the provided palm image and generate a brief preview of the full palm reading report.

Consider key features like lines, mounts, and any significant markers. Provide a concise overview that highlights potential insights into the person's personality, future, or life path.

Palm Image: {{media url=palmImage}}

Keep the preview short, no more than 3 sentences. Focus on the most prominent aspects of the palm. Do not mention anything about astrological signs or planetary positions, those are not part of the preview.`,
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
