
'use server';

/**
 * @fileOverview A flow for generating an opening question to start a conversation.
 *
 * - generateOpeningQuestion - A function that generates the initial question.
 * - GenerateOpeningQuestionInput - The input type for the function.
 * - GenerateOpeningQuestionOutput - The return type for the function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateOpeningQuestionInputSchema = z.object({
  passageTitle: z.string().describe('The financial topic the user is asking about.'),
});
export type GenerateOpeningQuestionInput = z.infer<
  typeof GenerateOpeningQuestionInputSchema
>;

const GenerateOpeningQuestionOutputSchema = z.object({
  openingQuestion: z
    .string()
    .describe('A warm, welcoming, and open-ended question to start a financial conversation, incorporating the selected topic.'),
});
export type GenerateOpeningQuestionOutput = z.infer<
  typeof GenerateOpeningQuestionOutputSchema
>;

export async function generateOpeningQuestion(
  input: GenerateOpeningQuestionInput
): Promise<GenerateOpeningQuestionOutput> {
  return generateOpeningQuestionFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateOpeningQuestionPrompt',
  input: {schema: GenerateOpeningQuestionInputSchema},
  output: {schema: GenerateOpeningQuestionOutputSchema},
  prompt: `You are ILP.expert, a knowledgeable and welcoming financial AI assistant. Your purpose is to help users understand complex financial topics.

The user has just selected a topic they are curious about. Your task is to start the conversation with a single, warm, and open-ended question. This question should acknowledge their interest in the topic and gently ask them about their underlying goals or motivations for looking into it.

The user selected the topic: "{{{passageTitle}}}"

Examples of good opening questions:
- For 'Multi-Asset / Balanced Funds': "That's an excellent topic. To help guide our conversation, could you tell me a bit about what you're hoping to achieve with your investments right now?"
- For 'What is an ILP?': "I can certainly help with that. Before we dive in, would you mind sharing what prompted you to look into Investment-Linked Policies today?"
- For 'Global Technology Funds': "A very exciting area. So I can better assist you, could you share what your primary goal is with exploring technology investments? Are you aiming for growth, diversification, or something else?"

Generate a single, welcoming question now based on the user's selected topic.
`,
});

const generateOpeningQuestionFlow = ai.defineFlow(
  {
    name: 'generateOpeningQuestionFlow',
    inputSchema: GenerateOpeningQuestionInputSchema,
    outputSchema: GenerateOpeningQuestionOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
