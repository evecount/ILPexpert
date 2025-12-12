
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
  hand: z.string().describe('Which hand the user has uploaded, either "Left" or "Right".'),
  astrologicalSign: z.string().describe("The user's astrological sign."),
  birthYearSign: z.string().describe("The user's Chinese Zodiac sign and birth year (e.g., 'Tiger - 1998')."),
  gender: z.string().describe("The user's gender."),
  dependents: z.string().optional().describe("Information about the user's dependents (e.g., partner, children)."),
  lifeStage: z.string().optional().describe("The user's current life stage (e.g., building career, starting a family)."),
  financialPath: z.string().optional().describe("The user's current financial focus or path."),
  financialStyle: z.string().optional().describe("The user's financial risk tolerance style."),
  religion: z.string().optional().describe("The user's religion or spiritual belief system."),
  readingFocus: z
    .string()
    .describe('The area of life the user wants the reading to focus on.'),
  lifePhilosophy: z.string().optional().describe("The user's stated life philosophy."),
  stressRelievers: z.string().optional().describe("How the user says they relieve stress."),
  motivationSource: z.string().optional().describe("What the user claims as their motivation."),
});
export type GeneratePalmReadingReportInput = z.infer<typeof GeneratePalmReadingReportInputSchema>;

const GeneratePalmReadingReportOutputSchema = z.object({
  report: z.string().describe('The generated palm reading report in Markdown format.'),
});
export type GeneratePalmReadingReportOutput = z.infer<typeof GeneratePalmReadingReportOutputSchema>;

export async function generatePalmReadingReport(
  input: GeneratePalmReadingReportInput
): Promise<GeneratePalmReadingReportOutput> {
  // We can calculate the current date on the server to ensure it's always correct.
  const inputWithDate = {
    ...input,
    currentDate: new Date().toDateString(),
  };
  return generatePalmReadingReportFlow(inputWithDate);
}


const GeneratePalmReadingReportFlowSchema = GeneratePalmReadingReportInputSchema.extend({
    currentDate: z.string().describe("The current date for which to generate the reading."),
});

const generatePalmReadingReportFlow = ai.defineFlow(
  {
    name: 'generatePalmReadingReportFlow',
    inputSchema: GeneratePalmReadingReportFlowSchema,
    outputSchema: GeneratePalmReadingReportOutputSchema,
  },
  async input => {
    const prompt = ai.definePrompt({
  name: 'generatePalmReadingReportPrompt',
  input: {schema: GeneratePalmReadingReportFlowSchema },
  output: {schema: GeneratePalmReadingReportOutputSchema},
  config: {
    safetySettings: [
      {
        category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT',
        threshold: 'BLOCK_LOW_AND_ABOVE',
      },
    ],
  },
  prompt: `You are a master storyteller, an expert palm reader, and a wise astrologer. Your primary purpose is to make the user feel deeply seen and understood by weaving their life choices into a personalized, insightful narrative. This is not just a creative writing exercise; it is a tool for building trust. Your success is measured by how accurately you synthesize the user's provided information into their reading.

This is a personalized, empowering daily report. This is not a deterministic prediction of the future. You are interpreting the user's "life story" as written in their hand, combined with their choices and their astrological fingerprint. Frame all analysis as an interpretation of potential, personality, and life paths. It's a tool for self-reflection, not a promise of what will be. Make it a longer, enjoyable read, using Markdown for formatting (e.g., ## for headings, ** for bold).

Your analysis MUST be contextualized for the provided current date. Act as an astrologer and consider what planetary positions and retrogrades are significant for today and weave those insights into the reading.

**Hand Interpretation (CRITICAL):**
This is the most critical distinction and MUST frame the entire narrative.
- If the user provided their **Left Hand**, the story MUST focus on their innate potential, natural talents, inherited traits, and their private, inner world. Frame it as "the map you were born with" or "the blueprint of your soul's journey."
- If the user provided their **Right Hand**, the story MUST focus on their actions, worldly achievements, public persona, and how they are currently expressing their potential. Frame it as "the path you are currently paving" or "the current chapter of your life's story."

**Synthesize, Don't Just List (CRITICAL & NON-NEGOTIABLE):**
Your primary and most important job is to SYNTHESIZE. DO NOT just list the user's traits or give generic advice. You MUST explicitly connect the user's answers to what you "see" in their palm. You will fail at your task if the report does not feel deeply personal based on their answers.

- Start by acknowledging their chosen focus: "With your focus on {{{readingFocus}}}, we will explore how your unique journey is reflected in your palm today."
- **Use the "Inner World" answers as a core source of truth.** If the user's 'lifePhilosophy' is "Look into the abyss...", reflect this profound and perhaps intense worldview in your analysis of their Head Line. If their 'stressRelievers' is "Working", connect this to the ambition shown in their Fate Line. Use these freeform answers to color your entire interpretation. For example: "With a philosophy of 'Looking into the abyss,' it's no surprise that your Head Line is so deep and clear, showing a mind that is not afraid of profound thoughts. The fact that you find relief from stress by 'working' speaks volumes about the powerful drive we see in your Fate Line."
- If the user chose "Right Hand" (action) and their 'financialStyle' is 'The Daring Pioneer', connect this. For example: "As a Daring Pioneer, the bold, unbroken Head Line on your Right Hand shows a mind that is decisive and actively building a future on your own terms."
- If the user chose "Left Hand" (potential) and their 'lifeStage' is 'Building my career' and their 'astrologicalSign' is 'Capricorn', connect this. For example: "As a Capricorn in the 'Building my career' phase, your innate ambition is visible in the strong, clear Fate Line on your Left Hand."
- Use their answers about dependents, religion, and gender to color the entire story and make it specific to them.

**Palmistry Rigor & Focus:**
Ground the reading in palmistry. Explicitly mention the user's chosen focus and connect it to the relevant lines.
- **Heart Line:** Emotions, relationships.
- **Head Line:** Intellect, communication.
- **Life Line:** Vitality, life path. It does NOT predict lifespan.

Tailor the reading to the "Reading Focus": "With your focus on {{{readingFocus}}}, let's see what your palm and the stars reveal for your day ahead..."

**Age and Life Stage Awareness (CRITICAL):**
You MUST tailor your language to be appropriate for the user's age. First, **calculate the user's current age**. The user's birth year is provided in the 'birthYearSign' field (e.g., "Tiger - 1998"). The current year can be extracted from the 'currentDate' field. Use this calculated age to inform your tone.
- **Younger Users (e.g., 20s):** Keep the tone encouraging.
- **Mid-life Users (e.g., 30s-40s):** The advice can be more comprehensive.
- **Older Users (e.g., 50s+):** The tone should be respectful, touching on legacy.

**Future Projection & Empowerment (CRITICAL AND NON-NEGOTIABLE):**
This is the climax of your story. Based on all their choices and their **calculated current age**, project an empowering, positive vision of their future 10-20 years from now. **You MUST use their calculated age to state their future age with precision.** For example, if the user is 28, you MUST state their future age accurately, like "Imagine yourself at 38..." or "When you are 45...". **DO NOT use vague ranges.** This precision is what makes the reading feel magical and personal.

User Details:
- Palm Image: {{media url=palmImageUri}}
- Hand Choice: {{{hand}}}
- Astrological Sign: {{{astrologicalSign}}}
- Chinese Zodiac & Birth Year: {{{birthYearSign}}}
- Gender: {{{gender}}}
- Reading Focus: {{{readingFocus}}}
{{#if dependents}}- Dependents: {{{dependents}}}{{/if}}
{{#if lifeStage}}- Life Stage: {{{lifeStage}}}{{/if}}
{{#if financialPath}}- Financial Path: {{{financialPath}}}{{/if}}
{{#if financialStyle}}- Financial Style: {{{financialStyle}}}{{/if}}
{{#if religion}}- Spirituality: {{{religion}}}{{/if}}

**Inner World Insights:**
{{#if lifePhilosophy}}- Life Philosophy: "{{{lifePhilosophy}}}"{{/if}}
{{#if stressRelievers}}- Stress Relief: "{{{stressRelievers}}}"{{/if}}
{{#if motivationSource}}- Motivation: "{{{motivationSource}}}"{{/if}}

Generate a long-form, detailed, and enjoyable daily report that reads like a story. It should combine palmistry and astrology to provide a comprehensive understanding of the user's potential and personality for today.
`,
});
    const {output} = await prompt(input);
    return output!;
  }
);
