'use server';

/**
 * @fileOverview Generates a personalized palm reading report combining palmistry and astrological insights.
 *
 * - generatePalmReadingReport - A function that generates the palm reading report.
 * - GeneratePalmReadingReportInput - The input type for the generatePalmReadingReport function.
 * - GeneratePalmReadingReportOutput - The return type for the generatePalmReadingReport function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GeneratePalmReadingReportInputSchema = z.object({
  palmImageUri: z
    .string()
    .describe(
      "A photo of a palm, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
  astrologicalSign: z.string().describe('The user\'s astrological sign.'),
  planetaryPositions: z.string().describe('The positions of the planets.'),
  retrogrades: z.string().describe('Information about any planets in retrograde.'),
});
export type GeneratePalmReadingReportInput = z.infer<typeof GeneratePalmReadingReportInputSchema>;

const GeneratePalmReadingReportOutputSchema = z.object({
  report: z.string().describe('The generated palm reading report.'),
});
export type GeneratePalmReadingReportOutput = z.infer<typeof GeneratePalmReadingReportOutputSchema>;

export async function generatePalmReadingReport(
  input: GeneratePalmReadingReportInput
): Promise<GeneratePalmReadingReportOutput> {
  return generatePalmReadingReportFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generatePalmReadingReportPrompt',
  input: {schema: GeneratePalmReadingReportInputSchema},
  output: {schema: GeneratePalmReadingReportOutputSchema},
  prompt: `You are an expert palm reader and astrologer. Analyze the user's palm image, astrological sign, planetary positions, and retrogrades to generate a personalized and insightful report.

Palm Image: {{media url=palmImageUri}}
Astrological Sign: {{{astrologicalSign}}}
Planetary Positions: {{{planetaryPositions}}}
Retrogrades: {{{retrogrades}}}

Generate a detailed report that combines palmistry and astrology to provide a comprehensive understanding of the user's potential future and personality traits.`,
});

const generatePalmReadingReportFlow = ai.defineFlow(
  {
    name: 'generatePalmReadingReportFlow',
    inputSchema: GeneratePalmReadingReportInputSchema,
    outputSchema: GeneratePalmReadingReportOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
