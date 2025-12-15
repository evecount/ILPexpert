
import { config } from 'dotenv';
config();

import '@/ai/flows/generate-reading-preview.ts';
import '@/ai/flows/generate-palm-reading-report.ts';
import '@/ai/flows/generate-reading-snippet.ts';
import '@/ai/flows/generate-initial-reflection.ts';
import '@/ai/flows/continue-conversation.ts';
import '@/ai/flows/generate-verse-for-name.ts';
import '@/ai/flows/generate-pastoral-response.ts';
import '@/ai/flows/generate-opening-question.ts';

