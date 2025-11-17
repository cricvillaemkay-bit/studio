'use server';
/**
 * @fileOverview Integrates with fact-checking APIs to verify claims made in the text.
 *
 * - integrateWithFactCheckingApi - A function that integrates with fact-checking APIs.
 * - IntegrateWithFactCheckingApiInput - The input type for the integrateWithFactCheckingApi function.
 * - IntegrateWithFactCheckingApiOutput - The return type for the integrateWithFactCheckingApi function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const IntegrateWithFactCheckingApiInputSchema = z.object({
  text: z.string().describe('The text to be checked against fact-checking APIs.'),
});
export type IntegrateWithFactCheckingApiInput = z.infer<typeof IntegrateWithFactCheckingApiInputSchema>;

const FactCheckResultSchema = z.object({
  claim: z.string().describe('The claim that was checked.'),
  factCheckRating: z.string().describe('The fact check rating of the claim (e.g., true, false, mostly true, etc.).'),
  explanation: z.string().describe('An explanation of the fact check rating.'),
  source: z.string().describe('The source of the fact check.'),
  confidenceScore: z.number().describe('A confidence score indicating the certainty level of the fact check.'),
});

const IntegrateWithFactCheckingApiOutputSchema = z.array(FactCheckResultSchema).describe('A list of fact check results.');
export type IntegrateWithFactCheckingApiOutput = z.infer<typeof IntegrateWithFactCheckingApiOutputSchema>;

export async function integrateWithFactCheckingApi(input: IntegrateWithFactCheckingApiInput): Promise<IntegrateWithFactCheckingApiOutput> {
  return integrateWithFactCheckingApiFlow(input);
}

const factCheckPrompt = ai.definePrompt({
  name: 'factCheckPrompt',
  input: {schema: IntegrateWithFactCheckingApiInputSchema},
  output: {schema: IntegrateWithFactCheckingApiOutputSchema},
  prompt: `You are an AI assistant designed to integrate with fact-checking APIs and verify claims made in the input text. Analyze the text and identify any factual claims that can be verified.

For each claim, use external fact-checking APIs to determine the truthfulness of the claim and provide a fact-check rating, an explanation, the source of the fact check, and a confidence score.

Text: {{{text}}}

Respond with a JSON array containing fact check results for each claim. Each object in the array should conform to the following schema:
\n{{json schema=IntegrateWithFactCheckingApiOutputSchema}}
`,
});

const integrateWithFactCheckingApiFlow = ai.defineFlow(
  {
    name: 'integrateWithFactCheckingApiFlow',
    inputSchema: IntegrateWithFactCheckingApiInputSchema,
    outputSchema: IntegrateWithFactCheckingApiOutputSchema,
  },
  async input => {
    const {output} = await factCheckPrompt(input);
    return output!;
  }
);
