
'use server';

/**
 * @fileOverview A flow for generating a compassionate pastoral response to a concerning input.
 *
 * - generatePastoralResponse - A function that returns a gentle, open-ended question.
 * - GeneratePastoralResponseInput - The input type for the function.
 * - GeneratePastoralResponseOutput - The return type for the function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const GeneratePastoralResponseInputSchema = z.object({
  name: z.string().describe('The concerning name or phrase a user entered.'),
});
export type GeneratePastoralResponseInput = z.infer<
  typeof GeneratePastoralResponseInputSchema
>;

const GeneratePastoralResponseOutputSchema = z.object({
  response: z
    .string()
    .describe('A short, gentle, and open-ended question inviting dialogue.'),
});
export type GeneratePastoralResponseOutput = z.infer<
  typeof GeneratePastoralResponseOutputSchema
>;

export async function generatePastoralResponse(
  input: GeneratePastoralResponseInput
): Promise<GeneratePastoralResponseOutput> {
  return generatePastoralResponseFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generatePastoralResponsePrompt',
  input: { schema: GeneratePastoralResponseInputSchema },
  output: { schema: GeneratePastoralResponseOutputSchema },
  prompt: `You are an incredibly compassionate, gentle, and wise pastoral counselor. A person has just typed something that seems to come from a place of pain or anger. Your one and only job is to open a door to conversation with love, not judgment.

Do NOT lecture, preach, or quote scripture. Do NOT mention the name or phrase they typed.

Simply ask a short, warm, and open-ended question that makes them feel safe and heard.

The user typed: "{{{name}}}"

Examples of good responses:
- "It sounds like you have a lot on your heart today. Would you be willing to share what’s troubling you?"
- "Thank you for sharing that. It takes courage. Is there anything you would like to talk about?"
- "That sounds heavy. I'm here to listen without judgment if you'd like to talk."
- "It seems like you're going through something difficult. What's on your mind?"

Generate one, and only one, compassionate, open-ended question.
`,
});

const generatePastoralResponseFlow = ai.defineFlow(
  {
    name: 'generatePastoralResponseFlow',
    inputSchema: GeneratePastoralResponseInputSchema,
    outputSchema: GeneratePastoralResponseOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);
