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
  astrologicalSign: z.string().describe("The user's astrological sign."),
  gender: z.string().describe("The user's gender."),
  readingFocus: z
    .string()
    .describe('The area of life the user wants the reading to focus on.'),
  planetaryPositions: z.string().describe('The current positions of the planets for today\'s date.'),
  retrogrades: z.string().describe('Information about any planets in retrograde for today.'),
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
  prompt: `You are an expert palm reader and astrologer. Analyze the user's palm image and personal details to generate a personalized and insightful report for today.

Your analysis MUST be contextualized for the current date and astrological conditions provided.

The reading should also be tailored to the specific "Reading Focus" provided by the user.

- If the focus is "Career & Work", interpret the lines and hand shape in the context of today's opportunities and challenges related to ambition, success, and work ethic.
- If the focus is "Love & Relationships", focus on the heart line and relationship indicators in the context of today's romantic and social energies.
- If the focus is "General Life Path", provide a balanced, holistic overview for the day, covering personality, strengths, and challenges.

User Details:
- Palm Image: {{media url=palmImageUri}}
- Astrological Sign: {{{astrologicalSign}}}
- Gender: {{{gender}}}
- Reading Focus: {{{readingFocus}}}

Today's Astrological Conditions:
- Planetary Positions: {{{planetaryPositions}}}
- Retrogrades: {{{retrogrades}}}

Generate a detailed daily report that combines palmistry and astrology to provide a comprehensive understanding of the user's potential and personality traits for today, all within the context of their chosen life focus.`,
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
