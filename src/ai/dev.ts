import { config } from 'dotenv';
config();

import '@/ai/flows/analyze-text-for-misinformation.ts';
import '@/ai/flows/evaluate-source-reputation.ts';
import '@/ai/flows/classify-text-and-provide-confidence.ts';
import '@/ai/flows/integrate-with-fact-checking-apis.ts';