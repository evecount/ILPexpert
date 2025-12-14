
'use server';

/**
 * @fileOverview A flow for generating a compassionate pastoral response to a concerning input.
 *
 * - generatePastoralResponse - A function that returns a gentle, open-ended question.
 * - GeneratePastoralResponseInput - The input type for the function.
 * - GeneratePastoralResponseOutput - The return type for the function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

const GeneratePastoralResponseInputSchema = z.object({
  name: z.string().describe('The concerning name or phrase a user entered.'),
});
export type GeneratePastoralResponseInput = z.infer<
  typeof GeneratePastoralResponseInputSchema
>;

const GeneratePastoralResponseOutputSchema = z.object({
  response: z
    .string()
    .describe('A short, gentle, and open-ended question inviting dialogue, followed by a suggestion to seek real-world support.'),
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

Your response should have two parts:
1. First, ask a short, warm, and open-ended question that makes them feel safe and heard.
2. After the question, add a new paragraph gently letting them know that this is a safe space to share, but if they need to talk to someone in person, the churches listed in the sponsorship section are there to help.

The user typed: "{{{name}}}"

Examples of good responses:
- "It sounds like you have a lot on your heart today. Would you be willing to share what’s troubling you?\n\nThis is a safe space to reflect, but please know if you ever need to speak with someone, the communities mentioned on our sponsorship page are there to listen."
- "That sounds heavy. I'm here to listen without judgment if you'd like to talk.\n\nRemember, if you feel you need more support, the churches we partner with are welcoming communities ready to help."
- "It seems like you're going through something difficult. What's on your mind?\n\nIf you would like to connect with a caring community, please consider reaching out to one of the churches we've listed on our site."

Generate a compassionate, two-part response now.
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
