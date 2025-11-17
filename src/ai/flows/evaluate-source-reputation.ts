'use server';

/**
 * @fileOverview Evaluates the reputation and historical accuracy of a given source.
 *
 * - evaluateSourceReputation - A function that evaluates the source reputation.
 * - EvaluateSourceReputationInput - The input type for the evaluateSourceReputation function.
 * - EvaluateSourceReputationOutput - The return type for the evaluateSourceReputation function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const EvaluateSourceReputationInputSchema = z.object({
  sourceUrl: z.string().url().describe('The URL of the source to evaluate.'),
});

export type EvaluateSourceReputationInput = z.infer<typeof EvaluateSourceReputationInputSchema>;

const EvaluateSourceReputationOutputSchema = z.object({
  reputationScore: z.number().describe('A score representing the reputation of the source (0-1).'),
  reliabilityAssessment: z.string().describe('A detailed assessment of the source reliability.'),
});

export type EvaluateSourceReputationOutput = z.infer<typeof EvaluateSourceReputationOutputSchema>;

export async function evaluateSourceReputation(input: EvaluateSourceReputationInput): Promise<EvaluateSourceReputationOutput> {
  return evaluateSourceReputationFlow(input);
}

const prompt = ai.definePrompt({
  name: 'evaluateSourceReputationPrompt',
  input: {schema: EvaluateSourceReputationInputSchema},
  output: {schema: EvaluateSourceReputationOutputSchema},
  prompt: `You are an expert in evaluating the reputation and reliability of online sources.

  Analyze the following source URL and provide a reputation score and a detailed reliability assessment.

  Source URL: {{{sourceUrl}}}

  Consider factors such as the source's history, transparency, fact-checking practices, and potential biases.

  Reputation Score (0-1): Assign a score from 0 to 1, where 0 indicates very low reputation and 1 indicates very high reputation.
  Reliability Assessment: Provide a detailed explanation of the source's reliability based on your analysis.

  Output in the following JSON format:
  {
    "reputationScore": number,
    "reliabilityAssessment": string
  }`,
});

const evaluateSourceReputationFlow = ai.defineFlow(
  {
    name: 'evaluateSourceReputationFlow',
    inputSchema: EvaluateSourceReputationInputSchema,
    outputSchema: EvaluateSourceReputationOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
