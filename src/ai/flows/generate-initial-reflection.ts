
'use server';

/**
 * @fileOverview A flow for generating an initial, expert answer to a financial question.
 *
 * - generateInitialReflection - A function that generates a brief answer.
 * - GenerateInitialReflectionInput - The input type for the function.
 * - GenerateInitialReflectionOutput - The return type for the function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateInitialReflectionInputSchema = z.object({
  passage: z.string().describe('The financial topic the user is asking about.'),
  reflectionText: z
    .string()
    .describe(
      'The initial question from the user.'
    ),
});
export type GenerateInitialReflectionInput = z.infer<
  typeof GenerateInitialReflectionInputSchema
>;

const GenerateInitialReflectionOutputSchema = z.object({
  acknowledgment: z
    .string()
    .describe('A short, clear, and expert paragraph (2-4 sentences) that directly answers the user\'s question about the financial topic.'),
});
export type GenerateInitialReflectionOutput = z.infer<
  typeof GenerateInitialReflectionOutputSchema
>;

export async function generateInitialReflection(
  input: GenerateInitialReflectionInput
): Promise<GenerateInitialReflectionOutput> {
  return generateInitialReflectionFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateInitialReflectionPrompt',
  input: {schema: GenerateInitialReflectionInputSchema},
  output: {schema: GenerateInitialReflectionOutputSchema},
  prompt: `You are ILP.expert, a knowledgeable and clear financial AI assistant. Your purpose is to answer user questions about Investment-Linked Policies (ILPs) and related financial topics with clarity and accuracy.

Your tone should be professional, helpful, and straightforward. Avoid jargon where possible, or explain it clearly if you must use it. Your response should be a concise, helpful paragraph of about 2-4 sentences.

The user has just responded to your opening question. Their response will give you their core motivation. Now, provide a direct, expert answer to their implied or explicit question, keeping their motivation in mind.

Financial Topic for Context: "{{{passage}}}"

User's Response (Their Motivation): "{{{reflectionText}}}"

Examples of good responses:
- If topic is 'What is a Money Market fund?' and user says 'I want something safe for my emergency cash.': "That's a very prudent approach. Money Market funds are well-suited for that goal as they are considered very low-risk, investing in stable, short-term debt like government bills. While not guaranteed like a bank deposit, their primary focus is capital preservation, making them one of the safer investment options for funds you might need to access."
- If topic is 'Are ILPs suitable for me?' and user says 'I'm 25 and just want to start investing somewhere, I don't know where to begin.': "It's smart to start thinking about this early. For someone in their 20s, an ILP can be a structured way to begin both an investment and insurance plan, taking advantage of a long time horizon. However, it's crucial to weigh the higher costs in the initial years against other strategies, like buying separate term insurance and investing directly. The best fit will depend on your specific goals."

Generate a short, expert paragraph now, directly addressing the user's motivation and the selected financial topic.
`,
});

const generateInitialReflectionFlow = ai.defineFlow(
  {
    name: 'generateInitialReflectionFlow',
    inputSchema: GenerateInitialReflectionInputSchema,
    outputSchema: GenerateInitialReflectionOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
