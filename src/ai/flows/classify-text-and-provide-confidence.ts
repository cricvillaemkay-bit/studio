'use server';
/**
 * @fileOverview Classifies input text as 'Real', 'Fake/Misinformation', or 'AI-Generated' and provides a confidence score.
 *
 * - classifyTextAndProvideConfidence - A function that handles the text classification and confidence score generation.
 * - ClassifyTextAndProvideConfidenceInput - The input type for the classifyTextAndProvideConfidence function.
 * - ClassifyTextAndProvideConfidenceOutput - The return type for the classifyTextAndProvideConfidence function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ClassifyTextAndProvideConfidenceInputSchema = z.object({
  text: z.string().describe('The text to classify.'),
  source: z.string().optional().describe('The source of the text (website, author).'),
});
export type ClassifyTextAndProvideConfidenceInput = z.infer<typeof ClassifyTextAndProvideConfidenceInputSchema>;

const ClassifyTextAndProvideConfidenceOutputSchema = z.object({
  classification: z.enum(['Real', 'Fake/Misinformation', 'AI-Generated']).describe('The classification of the text.'),
  confidenceScore: z.number().min(0).max(1).describe('The confidence score of the classification (0 to 1).'),
  reason: z.string().describe('Reasoning behind the classification.'),
});
export type ClassifyTextAndProvideConfidenceOutput = z.infer<typeof ClassifyTextAndProvideConfidenceOutputSchema>;

export async function classifyTextAndProvideConfidence(input: ClassifyTextAndProvideConfidenceInput): Promise<ClassifyTextAndProvideConfidenceOutput> {
  return classifyTextAndProvideConfidenceFlow(input);
}

const classifyTextAndProvideConfidencePrompt = ai.definePrompt({
  name: 'classifyTextAndProvideConfidencePrompt',
  input: {schema: ClassifyTextAndProvideConfidenceInputSchema},
  output: {schema: ClassifyTextAndProvideConfidenceOutputSchema},
  prompt: `You are an expert in identifying fake news, misinformation, and AI-generated text.

  Analyze the following text and classify it as either 'Real', 'Fake/Misinformation', or 'AI-Generated'. Also, provide a confidence score (0 to 1) indicating the certainty of your classification. The lower the score, the more uncertain you are.
  Explain the reason behind your classification.

  Text: {{{text}}}
  Source: {{#if source}}{{{source}}}{{else}}Unknown{{/if}}

  Respond in a JSON format that matches the following schema:
  {
    "classification": "Real | Fake/Misinformation | AI-Generated",
    "confidenceScore": number (0 to 1),
    "reason": string
  }`,
});

const classifyTextAndProvideConfidenceFlow = ai.defineFlow(
  {
    name: 'classifyTextAndProvideConfidenceFlow',
    inputSchema: ClassifyTextAndProvideConfidenceInputSchema,
    outputSchema: ClassifyTextAndProvideConfidenceOutputSchema,
  },
  async input => {
    const {output} = await classifyTextAndProvideConfidencePrompt(input);
    return output!;
  }
);
