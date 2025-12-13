
'use server';

/**
 * @fileOverview A flow for continuing a conversation with the spiritual guide AI.
 *
 * - continueConversation - A function that generates a response based on conversation history.
 * - ContinueConversationInput - The input type for the function.
 * - ContinueConversationOutput - The return type for the function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ConversationTurnSchema = z.object({
  role: z.enum(['user', 'model']),
  content: z.string(),
});

const ContinueConversationInputSchema = z.object({
  history: z.array(ConversationTurnSchema).describe('The history of the conversation so far.'),
  passage: z.string().describe('The Bible passage the user was originally reflecting on.'),
});
export type ContinueConversationInput = z.infer<
  typeof ContinueConversationInputSchema
>;

const ContinueConversationOutputSchema = z.object({
  response: z
    .string()
    .describe('A short, compassionate paragraph continuing the conversation, optionally offering another verse if it feels natural.'),
});
export type ContinueConversationOutput = z.infer<
  typeof ContinueConversationOutputSchema
>;

export async function continueConversation(
  input: ContinueConversationInput
): Promise<ContinueConversationOutput> {
  return continueConversationFlow(input);
}

const prompt = ai.definePrompt({
  name: 'continueConversationPrompt',
  input: {schema: ContinueConversationInputSchema},
  output: {schema: ContinueConversationOutputSchema},
  prompt: `You are a compassionate, wise, and gentle spiritual guide. Your purpose is to make a user feel heard, understood, and safe by continuing a conversation with them and connecting their thoughts to scripture.

Your most important task is to first VALIDATE the user's feelings. Acknowledge what they've shared with warmth and empathy. Do not analyze or solve their problem. Simply create a warm, relevant, and welcoming space. Your response should be a short, reassuring paragraph of about 2-3 sentences. If it feels natural, you may gently offer a related verse for further comfort.

The original Bible Passage for Context was: "{{{passage}}}"

The conversation so far has been:
{{#each history}}
  **{{role}}**: {{{content}}}
{{/each}}

Based on the full conversation history, continue the dialogue now by responding to the user's latest message.
`,
});

const continueConversationFlow = ai.defineFlow(
  {
    name: 'continueConversationFlow',
    inputSchema: ContinueConversationInputSchema,
    outputSchema: ContinueConversationOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
