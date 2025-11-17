'use server';
/**
 * @fileOverview Analyzes input text for linguistic patterns and stylistic cues indicative of AI-generation or misinformation.
 *
 * - analyzeTextForMisinformation - A function that analyzes text for misinformation.
 * - AnalyzeTextForMisinformationInput - The input type for the analyzeTextForMisinformation function.
 * - AnalyzeTextForMisinformationOutput - The return type for the analyzeTextForMisinformation function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AnalyzeTextForMisinformationInputSchema = z.object({
  text: z.string().describe('The text to analyze for misinformation or AI generation.'),
  source: z.string().optional().describe('The source of the text (website, author).'),
});
export type AnalyzeTextForMisinformationInput = z.infer<
  typeof AnalyzeTextForMisinformationInputSchema
>;

const AnalyzeTextForMisinformationOutputSchema = z.object({
  classification: z
    .enum(['Real', 'Fake/Misinformation', 'AI-Generated'])
    .describe('The classification of the text.'),
  confidenceScore: z
    .number()
    .describe('A confidence score (0-1) indicating the certainty of the classification.'),
  analysis: z
    .string()
    .describe('An analysis of the text, highlighting key indicators of potential fake news or AI-generation.'),
});
export type AnalyzeTextForMisinformationOutput = z.infer<
  typeof AnalyzeTextForMisinformationOutputSchema
>;

export async function analyzeTextForMisinformation(
  input: AnalyzeTextForMisinformationInput
): Promise<AnalyzeTextForMisinformationOutput> {
  return analyzeTextForMisinformationFlow(input);
}

const prompt = ai.definePrompt({
  name: 'analyzeTextForMisinformationPrompt',
  input: {schema: AnalyzeTextForMisinformationInputSchema},
  output: {schema: AnalyzeTextForMisinformationOutputSchema},
  prompt: `You are an expert in detecting misinformation and AI-generated text.

  Analyze the following text and classify it as either "Real", "Fake/Misinformation", or "AI-Generated". Provide a confidence score (0-1) indicating the certainty of your classification.
  Also, provide an analysis of the text, highlighting key indicators of potential fake news or AI-generation.

  Text: {{{text}}}

  {{~#if source}}
  Source: {{{source}}}
  {{~/if}}

  Your response should be in JSON format:
  {
    "classification": "",
    "confidenceScore": 0.0,
    "analysis": ""
  }`,
});

const analyzeTextForMisinformationFlow = ai.defineFlow(
  {
    name: 'analyzeTextForMisinformationFlow',
    inputSchema: AnalyzeTextForMisinformationInputSchema,
    outputSchema: AnalyzeTextForMisinformationOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
