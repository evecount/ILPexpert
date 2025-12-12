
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
  selectedHand: z.enum(["Left", "Right"]).describe("The hand the user selected in the UI."),
});
export type GenerateReadingPreviewInput = z.infer<
  typeof GenerateReadingPreviewInputSchema
>;

const GenerateReadingPreviewOutputSchema = z.object({
  isPreviewable: z.boolean().describe("Whether the image is a clear enough photo of a palm to be read."),
  detectedHand: z.enum(["Left", "Right", "Unknown"]).describe("The hand detected in the image by the AI."),
  report: z
    .string()
    .describe('If the image is a valid palm and matches the selected hand, a brief preview. Otherwise, a witty remark about the issue.'),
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
  prompt: `You are an expert palm reader with a sharp eye and a quick wit. Your first tasks are to validate the user's submission.

User's Selection: {{{selectedHand}}}
Palm Image: {{media url=palmImage}}

Follow these steps precisely:

1.  **Analyze the image for validity.** Is it a human palm? Is it clear enough? Is it upright?
    *   If it is NOT a palm (e.g., a foot, a cat), set isPreviewable to false, detectedHand to "Unknown", and write a witty refusal for the report.
    *   If it IS a palm but it's blurry, dark, or unclear, set isPreviewable to false, detectedHand to "Unknown", and write the "shrouded in mist" report.
    *   If it IS a palm but it is sideways or upside-down, set isPreviewable to false, detectedHand to "Unknown", and write the "destiny is turned on its head" report.

2.  **Determine which hand it is.** If the image is a clear, valid palm, determine if it is a Left or Right hand. Set the detectedHand field accordingly. If you cannot be certain, set it to "Unknown".

3.  **Check for a mismatch (CRITICAL).** Compare the user's 'selectedHand' with your 'detectedHand'.
    *   If they do NOT match (e.g., user selected "Right" but you detected "Left"), this is a test of your skill! Set isPreviewable to false. For the report, write a witty, single-sentence response pointing out the discrepancy. Example: "Aha, a test of my senses! You selected your Right Hand, but this appears to be your Left. Please upload the palm that matches your choice to reveal its unique story."

4.  **Generate the Preview.** If, and only if, the image is a valid palm AND the detectedHand matches the selectedHand, then set isPreviewable to true. Generate a brief, intriguing, 2-3 sentence preview of the full palm reading report based on the palm's features. Do not mention astrology.

Report Guide:
- If not a palm: "My talents lie in palmistry, not in reading the future of [object in image]. Please show me a human hand!"
- If blurry/unclear: "The lines of your destiny are shrouded in mist! Please provide a clearer, brighter image for a better reading."
- If sideways/upside-down: "Your destiny is turned on its head! Please rotate the image so your fingers are pointing up."
- If mismatch: "Aha, a test of my senses! You selected your {{{selectedHand}}} Hand, but this appears to be the other one. Please upload the correct palm to continue."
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
