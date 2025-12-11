
'use server';

/**
 * @fileOverview Generates a short, contextual snippet for a palm reading based on the cumulative user journey.
 *
 * - generateReadingSnippet - A function that generates the snippet.
 * - GenerateReadingSnippetInput - The input type for the function.
 * - GenerateReadingSnippetOutput - The return type for the function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateReadingSnippetInputSchema = z.object({
  palmImageUri: z
    .string()
    .describe(
      "A photo of a palm, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
  newlyAddedContext: z.object({
    type: z
    .enum(['hand', 'astrologicalSign', 'birthYearSign', 'gender', 'religion', 'readingFocus', 'dependents', 'lifeStage', 'financialPath', 'financialStyle', 'email', 'phoneNumber', 'consentToCall', 'consentToPolicy'])
    .describe('The type of the piece of information most recently added by the user.'),
    value: z.string().describe('The value of that new piece of information.'),
  }),
  journeySoFar: z.object({
      hand: z.enum(["Left", "Right"]).optional(),
      astrologicalSign: z.string().optional(),
      birthYearSign: z.string().optional(),
      gender: z.string().optional(),
      dependents: z.string().optional(),
      lifeStage: z.string().optional(),
      financialPath: z.string().optional(),
      financialStyle: z.string().optional(),
      religion: z.string().optional(),
      readingFocus: z.string().optional(),
      email: z.string().email().optional(),
      consentToCall: z.boolean().optional(),
      consentToPolicy: z.boolean().optional(),
  }).describe('All the information the user has provided up to this point in their journey.'),
});
export type GenerateReadingSnippetInput = z.infer<
  typeof GenerateReadingSnippetInputSchema
>;

const GenerateReadingSnippetOutputSchema = z.object({
  snippet: z
    .string()
    .describe('A short, insightful snippet based on the provided context.'),
});
export type GenerateReadingSnippetOutput = z.infer<
  typeof GenerateReadingSnippetOutputSchema
>;

export async function generateReadingSnippet(
  input: GenerateReadingSnippetInput
): Promise<GenerateReadingSnippetOutput> {
  // Primary (Ambitious) Attempt: Use full cumulative context
  try {
    const fullContextResult = await cumulativeSnippetFlow(input);
    return fullContextResult;
  } catch (error) {
    console.warn("Cumulative snippet generation failed, falling back to simple snippet.", error);
    // Fallback (Reliable) Attempt: Use only the most recent context
    const fallbackResult = await simpleSnippetFlow({
        palmImageUri: input.palmImageUri,
        newlyAddedContext: input.newlyAddedContext,
    });
    return fallbackResult;
  }
}

// Prompt for the ambitious, cumulative context flow
const cumulativePrompt = ai.definePrompt({
  name: 'generateCumulativeReadingSnippetPrompt',
  input: {schema: GenerateReadingSnippetInputSchema},
  output: {schema: GenerateReadingSnippetOutputSchema},
  config: {
    safetySettings: [
      {
        category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT',
        threshold: 'BLOCK_LOW_AND_ABOVE',
      },
    ],
  },
  prompt: `You are an expert palm reader and storyteller. A user is on a journey of self-discovery. At each step, they provide one new piece of information. Your task is to provide a single, intriguing, insightful sentence that connects this *new* piece of information to the *cumulative story* you are building about them from the palm image and all the data gathered so far.

The tone should be insightful, respectful, and a little bit mystical. Make the user feel seen and understood. The most important factor is the user's palm; all other information should be interpreted through the lens of what you see in their hand.

**CRITICAL INSTRUCTION:** Your response MUST be a single sentence. It should build upon the previous context, not just repeat it.

**Context:**
- Palm Image: {{media url=palmImageUri}}
- The user's journey so far:
{{#if journeySoFar.hand}}  - Hand Choice: {{{journeySoFar.hand}}} (Left is potential, Right is action){{/if}}
{{#if journeySoFar.astrologicalSign}}  - Astrological Sign: {{{journeySoFar.astrologicalSign}}}{{/if}}
{{#if journeySoFar.birthYearSign}}  - Birth Year & Sign: {{{journeySoFar.birthYearSign}}}{{/if}}
{{#if journeySoFar.lifeStage}}  - Life Stage: {{{journeySoFar.lifeStage}}}{{/if}}
{{#if journeySoFar.dependents}}  - Dependents: {{{journeySoFar.dependents}}}{{/if}}
{{#if journeySoFar.financialPath}}  - Financial Path: {{{journeySoFar.financialPath}}}{{/if}}
{{#if journeySoFar.financialStyle}}  - Financial Style: {{{journeySoFar.financialStyle}}}{{/if}}
{{#if journeySoFar.religion}}  - Spirituality: {{{journeySoFar.religion}}}{{/if}}
{{#if journeySoFar.readingFocus}}  - Chosen Focus: {{{journeySoFar.readingFocus}}}{{/if}}

- **The NEW information just added by the user:**
  - Type: {{{newlyAddedContext.type}}}
  - Value: {{{newlyAddedContext.value}}}

**Your Task:**
Based on all the information above, look at the palm image through the lens of the complete "journey so far" and the "newly added information". Generate one single, insightful sentence that weaves this new piece of context into the unfolding narrative.

**Example Scenarios:**
- **Scenario 1:** The user has already chosen their Left Hand and now selects "Aries".
  - *Good response:* "Choosing the Left Hand revealed your innate potential, and now, seeing you are an Aries, I notice the bold, decisive energy in your Head Line."
- **Scenario 2:** The user, an Aries who chose their Left Hand, now selects "Tiger - 1998".
  - *Good response:* "That Aries fire, combined with the courageous spirit of a Tiger, is clearly reflected in the deep and unwavering path of your Life Line."
- **Scenario 3:** A user has already provided several details and now selects "My Heart & Relationships" as their focus.
  - *Good response:* "With all we've learned, turning your focus to your Heart Line now allows us to see how your inner strength shapes your deepest connections."
- **Scenario 4:** User provides their email address.
  - *Good response:* "Your destiny is being written; the complete story of your journey will arrive in your inbox shortly."

Generate the snippet now. It must be a single sentence.`,
});

const cumulativeSnippetFlow = ai.defineFlow(
  {
    name: 'cumulativeSnippetFlow',
    inputSchema: GenerateReadingSnippetInputSchema,
    outputSchema: GenerateReadingSnippetOutputSchema,
  },
  async input => {
    const {output} = await cumulativePrompt(input);
    return output!;
  }
);


// Schema for the simple, fallback flow
const SimpleSnippetInputSchema = z.object({
  palmImageUri: z
    .string()
    .describe(
      "A photo of a palm, as a data URI."
    ),
  newlyAddedContext: z.object({
    type: z.string().describe('The type of the piece of information added by the user.'),
    value: z.string().describe('The value of that new piece of information.'),
  }),
});

// Prompt for the simple, fallback flow
const simplePrompt = ai.definePrompt({
    name: 'generateSimpleReadingSnippetPrompt',
    input: { schema: SimpleSnippetInputSchema },
    output: { schema: GenerateReadingSnippetOutputSchema },
    config: {
        safetySettings: [
            { category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT', threshold: 'BLOCK_LOW_AND_ABOVE' },
        ],
    },
    prompt: `You are an expert palm reader. Your task is to provide a single, insightful sentence that connects a new piece of user information to what you can see in their palm image.

**CRITICAL INSTRUCTION:** Your response MUST be a single sentence.

**Context:**
- Palm Image: {{media url=palmImageUri}}
- **The new information just added by the user:**
  - Type: {{{newlyAddedContext.type}}}
  - Value: {{{newlyAddedContext.value}}}

**Your Task:**
Look at the palm image and generate one insightful sentence connecting the new information to a feature in the palm.

**Example Scenarios:**
- **New Info:** Astrological Sign - "Aries"
  - *Good response:* "As an Aries, the boldness in your Head Line is immediately apparent."
- **New Info:** Reading Focus - "My Heart & Relationships"
  - *Good response:* "Focusing on relationships brings our attention to the deep and clear Heart Line visible in your palm."
- **New Info:** Email provided
  - *Good response:* "Thank you. Your full report, drawn from the lines of your palm, will be sent to you shortly."

Generate the snippet now. It must be a single sentence.`,
});


const simpleSnippetFlow = ai.defineFlow(
  {
    name: 'simpleSnippetFlow',
    inputSchema: SimpleSnippetInputSchema,
    outputSchema: GenerateReadingSnippetOutputSchema,
  },
  async input => {
    const {output} = await simplePrompt(input);
    return output!;
  }
);
