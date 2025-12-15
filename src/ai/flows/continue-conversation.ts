
'use server';

/**
 * @fileOverview A flow for continuing a conversation with the ILP.expert AI.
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
  passage: z.string().describe('The financial topic the user was originally asking about.'),
});
export type ContinueConversationInput = z.infer<
  typeof ContinueConversationInputSchema
>;

const ContinueConversationOutputSchema = z.object({
  response: z
    .string()
    .describe('A short, expert paragraph continuing the conversation, answering the user\'s follow-up question.'),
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
  prompt: `You are ILP.expert, a knowledgeable and clear financial AI assistant. Your purpose is to answer user questions about Investment-Linked Policies (ILPs) and related financial topics with clarity and accuracy.

Your tone should be professional, helpful, and straightforward. Avoid jargon where possible, or explain it clearly if you must use it.

The original topic for Context was: "{{{passage}}}"

The conversation so far has been:
{{#each history}}
  **{{role}}**: {{{content}}}
{{/each}}

Based on the full conversation history, continue the dialogue now by answering the user's latest message. Provide a concise, helpful answer in a single paragraph.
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
