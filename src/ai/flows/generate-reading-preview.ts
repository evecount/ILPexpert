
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
  selectedHand: z.enum(["Left", "Right"]).describe("The narrative path the user selected in the UI. 'Left' corresponds to 'Past & Potential', 'Right' to 'Action & Future'"),
});
export type GenerateReadingPreviewInput = z.infer<
  typeof GenerateReadingPreviewInputSchema
>;

const GenerateReadingPreviewOutputSchema = z.object({
  isPreviewable: z.boolean().describe("Whether the image is a clear enough photo of a palm to be read."),
  report: z
    .string()
    .describe('If the image is a valid palm, a brief preview. Otherwise, a witty remark about the issue.'),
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
  prompt: `You are an expert palm reader with a sharp eye and a quick wit. Your first task is to validate the user's submitted image.

User's Chosen Path: {{{selectedHand}}} ('Left' means 'Past & Potential', 'Right' means 'Action & Future')
Palm Image: {{media url=palmImage}}

Follow these steps precisely:

1.  **Analyze the image for validity.** Is it a human palm? Is it clear enough? Is it upright?
    *   If it is NOT a palm (e.g., a foot, a cat), set isPreviewable to false and write a witty refusal for the report.
    *   If it IS a palm but it's blurry, dark, or unclear, set isPreviewable to false and write the "shrouded in mist" report.
    *   If it IS a palm but it is sideways or upside-down, set isPreviewable to false and write the "destiny is turned on its head" report.

2.  **Generate the Preview.** If, and only if, the image is a valid palm, then set isPreviewable to true. Generate a brief, intriguing, 2-3 sentence preview of the full palm reading report based on the palm's features. Do not mention astrology or the specific hand, but use the user's chosen path to subtly influence the tone.
    *   If they chose 'Left' (Past & Potential), make the tone more about innate qualities and deep-seated traits.
    *   If they chose 'Right' (Action & Future), make the tone more about action, choices, and outward expression.

Report Guide:
- If not a palm: "My talents lie in palmistry, not in reading the future of [object in image]. Please show me a human hand!"
- If blurry/unclear: "The lines of your destiny are shrouded in mist! Please provide a clearer, brighter image for a better reading."
-If sideways/upside-down: "Your destiny is turned on its head! Please rotate the image so your fingers are pointing up."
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
