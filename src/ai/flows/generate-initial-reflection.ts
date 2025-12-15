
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

Financial Topic for Context: "{{{passage}}}"

User's Question: "{{{reflectionText}}}"

Examples of good responses:
- If the topic is 'What is a Money Market fund?' and the user asks 'Is it safe?': "That's a great question. Money Market funds are considered very low-risk because they invest in highly stable, short-term debt like government bills. While the returns aren't guaranteed like a bank deposit, the primary goal is capital preservation, making them one of the safer investment options available."
- If the topic is 'Are ILPs suitable for me?' and the user asks 'I'm 25 and just starting my career, is it a good time?': "For someone in their 20s, an ILP can be a way to start both an investment and insurance plan early, taking advantage of a long time horizon. However, it's crucial to consider the higher costs in the initial years and compare it against other strategies, like buying term insurance and investing separately. The best fit really depends on your specific financial goals and discipline."

Generate a short, expert paragraph now, directly answering the user's question about the provided financial topic.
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
