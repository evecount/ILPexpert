import {genkit} from 'genkit';
import {googleAI} from '@genkit-ai/google-genai';

export const ai = genkit({
  plugins: [googleAI()],
  model: {
    name: 'googleai/gemini-2.5-flash',
    candidates: ['googleai/gemini-1.5-flash-preview-0514'],
  },
});
